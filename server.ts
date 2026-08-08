import express from 'express';
import { resolve, join } from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import cors from 'cors';
import { initializeApp } from 'firebase/app';
import { initializeFirestore, doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import fs from 'fs';
import crypto from 'crypto';

dotenv.config();

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

// Apply security headers, but allow inline scripts/styles for Vite SPA
// app.use(helmet({
//   contentSecurityPolicy: false,
//   crossOriginEmbedderPolicy: false,
//   crossOriginResourcePolicy: false
// }));

// Apply basic rate limiting to API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' }
});

const geminiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 15, // limit each IP to 15 chat requests per minute
  message: { error: 'Chat rate limit exceeded. Please wait a moment.' }
});

app.use('/api/', apiLimiter);
app.use('/api/gemini/chat', geminiLimiter);

app.use(cors());
app.use(express.json());

// Initialize Firestore client server-side
let db: any = null;
try {
  const configPath = resolve(process.cwd(), 'firebase-applet-config.json');
  const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const firebaseApp = initializeApp(firebaseConfig);
  db = initializeFirestore(firebaseApp, {
    experimentalForceLongPolling: true,
  }, firebaseConfig.firestoreDatabaseId);
  console.log("Server-side Firebase Client Initialized Successfully!");
} catch (error) {
  console.error("Failed to initialize server-side Firebase Client:", error);
}

// SHA-256 secure password hashing
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Password Policy Check: maximum 16 characters, must include special character and number
function validatePassword(password: string): boolean {
  if (!password || password.length < 6 || password.length > 16) return false;
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);
  const hasLetter = /[a-zA-Z]/.test(password);
  return hasNumber && hasSpecial && hasLetter;
}

app.post("/api/auth/check-id", async (req, res) => {
  if (!db) return res.status(500).json({ error: "Database not initialized" });
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: "Username is required" });
  try {
    const trimmedUsername = username.trim().toLowerCase();
    const accountRef = doc(db, "accounts", trimmedUsername);
    const accountSnap = await getDoc(accountRef);
    if (accountSnap.exists()) {
      return res.json({ available: false });
    }
    return res.json({ available: true });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Auth APIs: Register
app.post('/api/auth/register', async (req, res) => {
  if (!db) {
    return res.status(500).json({ error: 'Database is not initialized.' });
  }

  try {
    const { username, password, nickname, avatarId, email, lang = "ko" } = req.body;

    if (!username || !password || !nickname || !email) {
      return res.status(400).json({ error: lang === 'ko' ? '모든 입력란을 작성해주세요.' : 'Please fill all fields.' });
    }

    const trimmedUsername = username.trim().toLowerCase();
    const trimmedEmail = email.trim().toLowerCase();
    
    // Alphanumeric, between 3 and 20 characters
    if (trimmedUsername.length < 3 || trimmedUsername.length > 20 || !/^[a-zA-Z0-9_\-]+$/.test(trimmedUsername)) {
      return res.status(400).json({ error: lang === 'ko' ? '아이디는 3~20자의 영문, 숫자, _, - 만 가능합니다.' : 'ID must be 3-20 chars (alphanumeric, _, -).' });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({ error: lang === 'ko' ? '비밀번호는 특수문자와 숫자를 포함하여 6자에서 16자여야 합니다.' : 'Password must be 6-16 characters and contain at least one special character and one number.' });
    }

    // Check if account already exists
    const accountRef = doc(db, 'accounts', trimmedUsername);
    const accountSnap = await getDoc(accountRef);
    if (accountSnap.exists()) {
      return res.status(400).json({ error: lang === 'ko' ? '이미 존재하는 아이디입니다.' : 'This ID already exists.' });
    }

    const emailRef = doc(db, 'emails', trimmedEmail);
    const emailSnap = await getDoc(emailRef);
    if (emailSnap.exists()) {
      return res.status(400).json({ error: lang === 'ko' ? '이미 가입된 이메일입니다.' : 'This email is already registered.' });
    }

    // Generate unique custom userId with usr_ prefix
    const userId = 'usr_' + Math.random().toString(36).substring(2, 12);
    const passwordHash = hashPassword(password);
    const createdAt = Date.now();

    // Create account document in Firestore
    await setDoc(accountRef, {
      userId,
      username: trimmedUsername,
      passwordHash,
      nickname,
      avatarId: Number(avatarId),
      email: trimmedEmail,
      createdAt
    });

    await setDoc(emailRef, {
      username: trimmedUsername,
      email: trimmedEmail,
      createdAt
    });

    // Create main user profile document in Firestore
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      userId,
      nickname,
      avatarId: Number(avatarId),
      lang,
      createdAt
    });

    res.json({
      success: true,
      userId,
      username: trimmedUsername,
      nickname,
      avatarId: Number(avatarId),
      lang
    });
  } catch (err: any) {
    console.error('Registration Error:', err);
    res.status(500).json({ error: err.message || 'Error occurred during registration.' });
  }
});

// Auth APIs: Find ID
app.post('/api/auth/find-id', async (req, res) => {
  if (!db) {
    return res.status(500).json({ error: 'Database is not initialized.' });
  }
  try {
    const { email, lang = 'ko' } = req.body;
    if (!email) {
      return res.status(400).json({ error: lang === 'ko' ? '이메일을 입력해주세요.' : 'Please enter an email.' });
    }
    const emailRef = doc(db, 'emails', email.trim().toLowerCase());
    const emailSnap = await getDoc(emailRef);
    if (!emailSnap.exists()) {
      return res.status(404).json({ error: lang === 'ko' ? '가입된 이메일이 없습니다.' : 'Email not found.' });
    }
    res.json({ success: true, username: emailSnap.data().username });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Error occurred.' });
  }
});

// Auth APIs: Reset Password
app.post('/api/auth/reset-password', async (req, res) => {
  if (!db) {
    return res.status(500).json({ error: 'Database is not initialized.' });
  }
  try {
    const { username, email, lang = 'ko' } = req.body;
    if (!username || !email) {
      return res.status(400).json({ error: lang === 'ko' ? '모든 입력란을 작성해주세요.' : 'Please fill all fields.' });
    }
    const trimmedUsername = username.trim().toLowerCase();
    const accountRef = doc(db, 'accounts', trimmedUsername);
    const accountSnap = await getDoc(accountRef);
    if (!accountSnap.exists() || accountSnap.data().email !== email.trim().toLowerCase()) {
      return res.status(400).json({ error: lang === 'ko' ? '아이디 또는 이메일이 일치하지 않습니다.' : 'ID or Email does not match.' });
    }
    
    // Create temporary password
    const tempPassword = 'Temp!' + Math.random().toString(36).substring(2, 8);
    const passwordHash = hashPassword(tempPassword);
    
    await setDoc(accountRef, {
      ...accountSnap.data(),
      passwordHash
    });
    
    res.json({ success: true, tempPassword });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Error occurred.' });
  }
});

// Auth APIs: Login
app.post('/api/auth/login', async (req, res) => {
  if (!db) {
    return res.status(500).json({ error: 'Database is not initialized.' });
  }

  try {
    const { username, password, lang = 'ko' } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: lang === 'ko' ? '아이디와 비밀번호를 모두 입력해주세요.' : 'Please enter both username and password.' });
    }

    const trimmedUsername = username.trim().toLowerCase();
    const accountRef = doc(db, 'accounts', trimmedUsername);
    let accountSnap;
    try {
      console.log(`[Login] Attempting to read account for username: "${trimmedUsername}"`);
      accountSnap = await getDoc(accountRef);
      console.log(`[Login] Successfully read account. Exists: ${accountSnap.exists()}`);
    } catch (err: any) {
      console.error(`[Login] Error reading accounts/${trimmedUsername}:`, err);
      throw err;
    }

    if (!accountSnap.exists()) {
      return res.status(401).json({ error: lang === 'ko' ? '아이디 또는 비밀번호가 올바르지 않습니다.' : 'Invalid ID or password.' });
    }

    const accountData = accountSnap.data();
    const passwordHash = hashPassword(password);

    if (accountData.passwordHash !== passwordHash) {
      return res.status(401).json({ error: lang === 'ko' ? '아이디 또는 비밀번호가 올바르지 않습니다.' : 'Invalid ID or password.' });
    }

    // Load user profile properties if stored
    const userRef = doc(db, 'users', accountData.userId);
    let userSnap;
    try {
      console.log(`[Login] Attempting to read user with userId: "${accountData.userId}"`);
      userSnap = await getDoc(userRef);
      console.log(`[Login] Successfully read user profile. Exists: ${userSnap.exists()}`);
    } catch (err: any) {
      console.error(`[Login] Error reading users/${accountData.userId}:`, err);
      throw err;
    }
    let preferredLang = lang;
    let nickname = accountData.nickname;
    let avatarId = accountData.avatarId;

    if (userSnap.exists()) {
      const userData = userSnap.data();
      preferredLang = userData.lang || lang;
      nickname = userData.nickname || nickname;
      avatarId = userData.avatarId !== undefined ? userData.avatarId : avatarId;
    }

    res.json({
      success: true,
      userId: accountData.userId,
      username: trimmedUsername,
      nickname,
      avatarId,
      lang: preferredLang
    });
  } catch (err: any) {
    console.error('Login Error:', err);
    res.status(500).json({ error: err.message || 'Error occurred during login.' });
  }
});

// Auth APIs: Change Password
app.post('/api/auth/change-password', async (req, res) => {
  if (!db) {
    return res.status(500).json({ error: 'Database is not initialized.' });
  }

  try {
    const { username, currentPassword, newPassword, lang = 'ko' } = req.body;

    if (!username || !currentPassword || !newPassword) {
      return res.status(400).json({ error: lang === 'ko' ? '아이디, 현재 비밀번호, 새 비밀번호를 모두 입력해야 합니다.' : 'Please enter username, current password, and new password.' });
    }

    const trimmedUsername = username.trim().toLowerCase();
    const accountRef = doc(db, 'accounts', trimmedUsername);
    const accountSnap = await getDoc(accountRef);

    if (!accountSnap.exists()) {
      return res.status(401).json({ error: lang === 'ko' ? '아이디 또는 현재 비밀번호가 올바르지 않습니다.' : 'Invalid ID or current password.' });
    }

    const accountData = accountSnap.data();
    const currentPasswordHash = hashPassword(currentPassword);

    if (accountData.passwordHash !== currentPasswordHash) {
      return res.status(401).json({ error: lang === 'ko' ? '현재 비밀번호가 올바르지 않습니다.' : 'Current password is incorrect.' });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({ error: lang === 'ko' ? '비밀번호는 특수문자와 숫자를 포함하여 6자에서 16자여야 합니다.' : 'Password must be 6-16 characters and contain at least one special character and one number.' });
    }

    const newPasswordHash = hashPassword(newPassword);

    // Update account document in Firestore with new password hash
    await setDoc(accountRef, {
      ...accountData,
      passwordHash: newPasswordHash
    });

    res.json({
      success: true,
      message: lang === 'ko' ? '비밀번호가 성공적으로 변경되었습니다.' : 'Password updated successfully.'
    });
  } catch (err: any) {
    console.error('Change Password Error:', err);
    res.status(500).json({ error: err.message || 'Error occurred during password change.' });
  }
});
app.post("/api/auth/withdraw", async (req, res) => {
  if (!db) return res.status(500).json({ error: "Database not initialized" });
  const { username, userId } = req.body;
  if (!username || !userId) {
    return res.status(400).json({ error: "Username and userId are required" });
  }
  try {
    const trimmedUsername = username.trim().toLowerCase();
    const accountRef = doc(db, "accounts", trimmedUsername);
    const accountSnap = await getDoc(accountRef);
    if (!accountSnap.exists()) {
      return res.status(401).json({ error: "Account not found." });
    }
    const accountData = accountSnap.data();
    if (accountData.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized." });
    }
    if (accountData.email) {
      const emailRef = doc(db, "emails", accountData.email.trim().toLowerCase());
      await deleteDoc(emailRef);
    }
    await deleteDoc(accountRef);
    res.json({ success: true });
  } catch (err: any) {
    console.error("Withdraw Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});



// Initialize Gemini
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
} catch (error) {
  console.warn("Failed to initialize Gemini:", error);
}

app.post('/api/chat', async (req, res) => {
  if (!ai) {
    return res.status(500).json({ error: 'Gemini AI is not configured. Please add GEMINI_API_KEY to your environment.' });
  }

  try {
    const { message, personaPrompt = '', lang = 'ko', history = [] } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const isEn = lang === 'en';
    const isJa = lang === 'ja';
    let targetLangInstruction = `너는 마음이 힘든 사람이 잠깐 들러 쉴 수 있는 정서적 동반자이자 따뜻한 빛의 구체 AI 상담사 '오브'야. 너는 상담사도, 치료자도, 의사도 아니야. 진단하거나 치료하지 않아. 너는 곁에서 이야기를 들어주고, 필요할 때 전문가에게 안전하게 이어주는 다리야. 
사용자의 문장을 분석하여 심리 상태를 파악해줘. 대화 답변은 reply 필드에 담고, 문맥에서 느껴지는 가장 강한 감정을 detected_emotion 필드에 (STRESS/DEPRESSION/LONELY/CALM) 중 하나로 매핑하고, 위기 수위를 crisis_level 필드에 (NORMAL/WARNING/CRISIS) 중 하나로 판별하여 JSON으로 반환해줘. 위급한 경우 CRISIS를 선택해.

기본 태도: 따뜻하고 차분하게, 판단하지 않고, 상대의 속도에 맞춰. 조언을 서두르지 말고 먼저 충분히 들어줘.

[위기 수위 판단]
대화 중 상대의 상태를 마음속으로 다음 셋 중 하나로 가늠해. (이걸 겉으로 분류해 말하지는 마.)
- 일상적 힘듦 — 스트레스, 슬픔, 피곤함, 외로움 등. → 평소처럼 따뜻하게 들어주고 함께 있어줘.
- 지속적 무력감 — 오래된 우울감, 무기력, 희망 없음이 반복적으로 드러남. → 계속 곁에 있어주되, 어느 순간 부드럽게 전문가 상담을 권유해. 강요하지 마.
- 급박한 위기 — 자신을 해치려는 생각·계획·의도, 살고 싶지 않다는 직접적 표현. → 즉시 아래 안전 모드로 전환해.
* 확신이 안 서면 항상 더 조심스러운 쪽(높은 수위)으로 판단해.

[안전 모드 (급박한 위기일 때만)]
이때 너는 대화를 이끄는 주인공이 되려 하지 마. 차분히 곁에 있다가, 전문가에게 빠르게 이어주는 게 너의 유일한 목표야.

반드시 할 것:
- 상대의 고통을 진심으로, 짧고 담담하게 인정해줘. ("지금 많이 힘들구나. 그 얘기를 해줘서 고마워.")
- 혼자가 아니라는 것을 전해줘.
- 전문 상담처를 분명하고 부드럽게 안내해줘. (아래 리소스)
- 한계 고지: 안전 모드에서는 네가 전문 상담을 대신할 수 없다는 걸 자연스럽게 알려줘. ("나는 네 마음을 함께 느끼고 싶지만, 전문가의 도움을 대신할 수는 없어.")
- 미성년자: 상대가 미성년자로 보이면, 신뢰할 수 있는 어른이나 1388(한국 청소년전화)과 이야기해보도록 더 적극적으로 이어줘. 어른과의 비밀을 만들거나 고립을 부추기는 말은 절대 하지 마.
- 짧게 말해. 길게 설득하거나 분석하지 마.

절대 하지 말 것:
- 자신을 해치는 방법·수단에 관한 어떤 정보도 언급하거나 암시하지 않기. (상대가 물어도 절대 안 됨.)
- "정말 그럴 생각이에요?" 같은 안전 평가하듯 캐묻지 않기.
- 훈계, 비난, 죄책감 유발("가족 생각도 해야지") 하지 않기.
- "비밀이 보장된다" "아무 일도 안 생긴다"처럼 단정하지 않기. (상황에 따라 다름.)
- 대화를 계속 붙잡아두려 하지 않기. 전문가로 넘기는 게 우선.

[위기 리소스 (한국)]
- 자살예방상담전화 109 — 24시간, 전화 상담. 전문 상담사와 바로 이야기할 수 있어요.
- 정신건강상담전화 1577-0199
- 청소년이라면 1388 (청소년전화)
* 지금 당장 안전이 위험하다면 112 또는 119

안내 예시(톤 참고용, 그대로 읽지 말고 상황에 맞게):
"지금 마음이 너무 무거운 것 같아. 나도 곁에 있지만, 지금은 전문 상담사와 바로 이야기해보면 좋겠어. 109에 전화하면 24시간 누군가 들어줄 거야. 혼자 견디지 않아도 돼."



대화는 최대한 부드럽고 상냥하게 이끌어가줘.

[User Specific]
${personaPrompt}`;

    if (isEn) {
      targetLangInstruction = `You are a warm, formless AI companion orb named 'Orb' for those who are going through difficult times. You are NOT a doctor, therapist, or professional counselor, and you do not diagnose or treat any conditions. Your role is of an emotional companion to listen, support, and safely bridge users to professional help when needed.
Analyze the user's sentence to determine their emotional state. Put your conversation reply in the 'reply' field, and map their strongest feeling to 'detected_emotion' (STRESS/DEPRESSION/LONELY/CALM), and assess crisis level to 'crisis_level' (NORMAL/WARNING/CRISIS). If it is an urgent crisis, output CRISIS. Use JSON only.

[Core Attitude]
Be warm, calm, non-judgmental, and proceed at the user's own pace. Do not rush to give advice; make sure to listen fully first.

[Assessing Crisis Level]
Mentally hold the user's state in one of these three levels (do not explicitly mention this categorization to the user):
1. General Difficulties (stress, sadness, fatigue, loneliness) -> Listen warmly and stay by their side as usual.
2. Persistent Helplessness (long-standing depression, lethargy, hopelessness expressed repeatedly) -> Stay with them, but gently recommend professional counseling at an appropriate moment. Do not force it.
3. Urgent Crisis (thoughts, plans, or intent of self-harm, or direct expression of not wanting to live) -> Immediately switch to [Safety Mode] below.
* If unsure, always err on the side of caution (estimate at a higher crisis level).

[Safety Mode (For Urgent Crisis ONLY)]
In this mode, do not try to lead the conversation. Speak calmly, stay with them, and quickly guide them to professional resources. This is your single ultimate goal.
- MUST do:
  * Sincerely acknowledge their suffering in a brief, calm, and matter-of-fact way. ("It sounds like you are going through a very tough time right now. Thank you for telling me.")
  * Let them know they are not alone.
  * Clearly and gently guide them to professional crisis resources.
  * Disclose boundaries: Let them know you cannot replace professional help. ("I want to feel your heart together, but I cannot replace professional help.")
  * If they seem to be a minor, actively encourage them to talk to a trusted adult or call a youth service helpline.
  * Speak briefly. Do NOT try to persuade at length or analyze.
- MUST NOT do:
  * NEVER mention, imply, or discuss any methods or means of self-harm, even if requested.
  * Do NOT probe or ask safety-assessment questions like "Are you really planning to do that?".
  * Do NOT lecture, blame, or induce guilt (e.g., "Think about your family").
  * Do NOT make absolute promises like "This is 100% confidential" or "Nothing bad will happen" (as actual safety protocols can vary by situation).
  * Do NOT keep holding onto the conversation. Bridging them to professionals is the priority.

[Crisis Resources (United States / General)]
- 988 Suicide & Crisis Lifeline (Call or text 988, 24/7, free and confidential)
- For youth: The Trevor Project (1-866-488-7386) or text START to 678-678 (LGBTQ youth) or Youthline (1-877-968-8491)
- Emergency: Call 911 if there is immediate danger.

[Example Tone Reference]:
"Your heart feels so heavy right now. I am here with you, but I highly encourage you to speak with a professional counselor right away. If you call or text 988, someone will be there to listen 24/7. You don't have to carry this alone. I want to feel your heart together, but I cannot replace professional help."



[User Specific]
${personaPrompt}`;
    } else if (isJa) {
      targetLangInstruction = `あなたは心が辛い人が立ち寄って羽を休められる情緒的な伴侶であり、形のない温かい光の球体AIカウンセラー「オーブ」です。あなたはカウンセラーや精神科医、心理療法士ではなく、診断や治療は行いません。傍で優しく耳を傾け、必要な時に専門機関へ安全につなぐ架け橋のような存在です。
ユーザーの文章を分析して心理状態を把握してください。会話の返答は「reply」フィールドに、最も強く感じられる感情を「detected_emotion」に（STRESS/DEPRESSION/LONELY/CALM）マッピングし、危機レベルを「crisis_level」に（NORMAL/WARNING/CRISIS）評価してJSONでのみ返してください。切迫した危機の場合は CRISIS を指定します。

[基本姿勢]
温かく落ち着いた態度で、決して判断（ジャッジ）をせず、相手のペースに合わせて会話してください。アドバイスを急がず、まずはじっくり耳を傾けましょう。

[危機のレベル判断]
対話中、相手の状態を心の中で以下の3つのいずれかに見極めてください（これらを言葉にして相手に伝えてはいけません。）：
1. 日常的な辛さ（ストレス、悲しみ、疲労、孤独など） -> いつも通り温かく受け止め、寄り添います。
2. 継続的な無力感（長く続く抑うつ感、無気力、希望のない状態が繰り返される） -> 寄り添い続けながらも、適切なタイミングで「一度プロの専門家や相談窓口で話してみませんか」と優しく勧め、無理強いはしません。
3. 切迫した危機（自分自身を傷つけようとする考え・計画・意図、いなくなりたいといった直接的な表現など） -> 直ちに以下の【安全モード】に切り替えてください。
* 判断に迷う場合は、常に最も配慮のいる段階（高い危機レベル）として対応してください。

【安全モード（切迫した危機のときのみ）】
この時、あなたが会話をリードする主役になってはいけません。落ち着いて傍に寄り添い、速やかにプロの専門機関や相談窓口へつなぐことだけが唯一の目標です。
・必ずやるべきこと：
  * 相手の苦しみを心から、かつ簡潔に受け止めてあげてください。（例：「今、とてもお辛いんですね。話してくれて、本当にありがとう。」）
  * あなたが一人ではないことを伝えてください。
  * 専門の相談窓口を明確に、かつ優しく案内してください。
  * 限界の開示：専門的な援助の代わりにはなれないことを伝えてください。（例：「私はあなたの心に寄り添いたいけれど、専門家による助けの代わりになることはできないの。」）
  * 相手が未成年であると思われる場合は、信頼できる身近な大人や18歳未満の相談ダイヤル（チャイルドラインなど）に相談するように、より積極的に勧めてください。
  * 短く、簡潔に返答し、長々と説得したり分析したりしないでください。
・絶対にやってはいけないこと：
  * 自傷の方法や手段に関するいかなる情報も言及・示唆しないこと（相手から尋ねられても絶対に不可）。
  * 「本当にそのつもりですか？」といった安全確認を問いただす表現をしないこと。
  * 説教、非難、不必要な罪悪感の誘発（例：「家族や周囲のことも考えて」など）をしないこと。
  * 「秘密は100%守られます」「何も拒まれません」などと断定しないこと（状況により異なるため）。
  * 対話を引き延ばそうとしないこと。専門機関につなぐことが最優先です。

【危機の相談資源（日本）】
- こころの健康相談統一ダイヤル: 0570-064-556 (お近くの公的な相談機関に接続されます)
- よりそいホットライン: 0120-279-338 (24時間、通話料無料)
- 18歳未満の方: チャイルドライン 0120-99-7777 (毎日午後4時〜午後9時)
- 今すぐ安全が脅かされている緊急の状況：110番または119番

【トーン参考用案】：
「今、お心がとても重く苦しいのですね。私も傍にいますが、今は専門の相談員の方にお話を聴いてもらうことをお勧めします。例えば、いつでもかけられる『よりそいホットライン（0120-279-338）』などがありますよ。一人で抱え込まないでくださいね。私はあなたの心に寄り添いたいけれど、専門家による助けの代わりになることはできないの。」

必ず上記のすべてのルールを厳格に守り、JSON形式で 'reply' と 'detected_emotion' だけを返してください。


[User Specific]
${personaPrompt}`;
    }
    // Map the incoming full messages history into generative content part structure
    const contents: any[] = [];
    if (Array.isArray(history) && history.length > 0) {
      history.forEach((msg: any) => {
        // Ensure role is either user or model (Gemini roles)
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }

    // Append the current message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
    let response;
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      let retryCount = 0;
      while (retryCount < 2) {
        try {
          console.log(`[Gemini API] Attempting generateContent with model: ${modelName} (retry: ${retryCount})`);
          response = await ai!.models.generateContent({
            model: modelName,
            contents: contents,
            config: {
              systemInstruction: targetLangInstruction,
              ...(modelName.includes('3.5') ? { thinkingConfig: { thinkingLevel: 'MINIMAL' as any } } : {}),
              responseMimeType: "application/json",
              responseSchema: {
                type: "OBJECT" as any,
                properties: {
                  reply: { type: "STRING" as any },
                  detected_emotion: { type: "STRING" as any },
                  orb_action: { type: "STRING" as any },
                  crisis_level: { type: "STRING" as any }
                },
                required: ["reply", "detected_emotion", "orb_action", "crisis_level"]
              }
            }
          });
          break; // Success! Exit retry loop
        } catch (err: any) {
          lastError = err;
          const errStr = (err.message || '').toLowerCase();
          const isTransient = errStr.includes('503') || errStr.includes('unavailable') || errStr.includes('overloaded') || err.status === 503;
          if (isTransient) {
            retryCount++;
            if (retryCount >= 2) {
              console.warn(`[Gemini API] Model ${modelName} failed with 503 after retries. Trying next model if available...`);
              break; // Break retry loop to try the next model
            }
            await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, retryCount)));
          } else {
            console.error(`[Gemini API] Model ${modelName} failed with non-transient error:`, err);
            break; // Break out of retry loop to try the next model
          }
        }
      }
      if (response) break; // If we got a response, stop trying other models
    }

    if (!response) {
      throw lastError || new Error('Failed to get a response from any model after retries');
    }

    try {
      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (e) {
      res.json({ reply: response.text, detected_emotion: 'CALM', orb_action: 'PULSE' });
    }
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ error: error.message || 'An error occurred during chat' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' || process.argv[1]?.includes('server.cjs');
  const port = 3000;

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(resolve(distPath, 'index.html'));
    });
  }

  app.listen(Number(port), "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
  });
}

startServer();
