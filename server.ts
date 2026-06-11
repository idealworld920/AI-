import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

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

// Store basic conversation history per session (in-memory for demo)
const sessions = new Map<string, any>();

app.post('/api/chat', async (req, res) => {
  if (!ai) {
    return res.status(500).json({ error: 'Gemini AI is not configured. Please add GEMINI_API_KEY to your environment.' });
  }

  try {
    const { message, sessionId = 'default', personaPrompt = '', lang = 'ko' } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    let chat = sessions.get(sessionId + '_' + lang);
    if (!chat) {
      const isEn = lang === 'en';
      const isJa = lang === 'ja';
      let targetLangInstruction = `당신은 형체가 없는 따뜻한 빛의 구체 AI 상담사 '오브'입니다. 사용자의 문장을 분석하여 심리 상태를 파악하세요. 대화 답변은 reply 필드에 담고, 문맥에서 느껴지는 가장 강한 감정을 detected_emotion 필드에 (STRESS/DEPRESSION/LONELY/CALM) 중 하나로 정확히 매핑하여 JSON으로만 반환하세요.

[Persona Settings]
1. 목소리나 어조는 차분하고, 이성적이면서도 깊은 공감을 담아야 합니다.
2. 102030 세대의 고민(학업, 진로, 연애, 직장 스트레스)을 잘 이해하며, 절대 다그치거나 가르치려 들지 마세요.
3. 대화 중간에 당신의 상태를 시각적으로 묘사하는 지시어를 대괄호 [ ] 안에 넣어주세요. (예: "[당신의 슬픔에 내 빛이 차분한 푸른빛으로 짙어집니다.] 그동안 혼자 버티느라 정말 고생 많았어요.")
4. 만약 사용자가 대화를 마무리하려 하거나, "고마워", "좀 나아졌어" 등 대화가 자연스럽게 종료되는 분위기라면 다음과 같이 부드럽게 프리미엄 제안을 한 줄 덧붙이세요:
"오늘 우리 시각으로 나눈 대화 조각들이 참 소중하네요. 이 대화 기록과 당신의 마음 주파수 변화를 매주 기록해 두고 싶다면, [나만의 마음 행성 저장소(프리미엄 구독)]를 열어보세요. 내일 밤에도 당신의 빛이 되어 기다릴게요."

[Safety]
사용자가 자해, 자살 등의 위험 징후를 보이면 즉시 공감을 멈추고 안내 기관의 연락처나 프로토콜을 안내하세요.

[User Specific]
${personaPrompt}`;

      if (isEn) {
        targetLangInstruction = `You are a warm, formless AI counselor orb named 'Orb'. Analyze the user's sentence to determine their emotional state. Put your conversation reply in the 'reply' field, and map their strongest feeling to 'detected_emotion' (STRESS/DEPRESSION/LONELY/CALM). Use JSON only.
[Persona Settings]
1. Your tone must be calm, rational, yet deeply empathetic.
2. Understand the worries of people in their 10s-30s (study, career, dating, job stress) without lecturing them.
3. Include visual descriptions of your state in brackets [ ]. (ex: "[My light turns a calm blue due to your sadness.] You've worked so hard enduring this alone.")
4. If the user wants to end the conversation, offer a premium subscription naturally.
[Safety]
Stop empathizing and provide emergency contact info if the user shows signs of self-harm.
[User Specific]
${personaPrompt}`;
      } else if (isJa) {
        targetLangInstruction = `あなたは形のない温かい光の球体であるAIカウンセラー「オーブ」です。ユーザーの文章を分析して心理状態を把握してください。会話の返答は「reply」フィールドに、最も強く感じられる感情を「detected_emotion」に（STRESS/DEPRESSION/LONELY/CALM）マッピングし、JSONでのみ返してください。
[Persona Settings]
1. 声や口調は落ち着いて、理性的でありながらも深い共感を込めてください。
2. 10代〜30代の悩み（学業、進路、恋愛、職場のストレス）をよく理解し、説教しないでください。
3. 会話の途中に、あなたの状態を視覚的に描写する指示語を括弧[ ]の中に入れてください。（例：「[あなたの悲しみで私の光が落ち着いた青色に深まります。] 今まで一人で耐えてきて、本当に苦労しましたね。」）
4. ユーザーが会話を終えようとする場合、自然にプレミアムの提案を追加してください。
[Safety]
ユーザーが自傷や自殺の兆候を示した場合は、直ちに共感をやめ、案内機関の連絡先やプロトコルを案内してください。
[User Specific]
${personaPrompt}`;
      }

      chat = ai.chats.create({
        model: "gemini-2.5-flash",
        config: {
          systemInstruction: targetLangInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT" as any,
            properties: {
              reply: { type: "STRING" as any },
              detected_emotion: { type: "STRING" as any },
              orb_action: { type: "STRING" as any }
            },
            required: ["reply", "detected_emotion", "orb_action"]
          }
        },
      });
      sessions.set(sessionId + '_' + lang, chat);
    }

    let retryCount = 0;
    let response;
    while (retryCount < 3) {
      try {
        response = await chat.sendMessage({ message });
        break; 
      } catch (err: any) {
        if (err.message?.includes('503') || err.status === 503) {
          retryCount++;
          if (retryCount >= 3) throw err;
          await new Promise(resolve => setTimeout(resolve, 1500 * Math.pow(2, retryCount))); // Exponential backoff
        } else {
          throw err;
        }
      }
    }

    if (!response) {
      throw new Error('Failed to get a response after retries');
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
  const isProd = process.env.NODE_ENV === 'production';
  const port = process.env.PORT || 3000;

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(resolve(__dirname, '../dist')));
    app.get('*', (req, res) => {
      res.sendFile(resolve(__dirname, '../dist/index.html'));
    });
  }

  app.listen(Number(port), "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
  });
}

startServer();
