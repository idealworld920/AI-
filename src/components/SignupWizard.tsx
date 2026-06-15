import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ChevronRight, User, Shield, Sparkles } from 'lucide-react';
import { BackgroundParticles } from './BackgroundParticles';
import { LegalModal } from './LegalModal';
import { getLegalDoc, LegalDocId } from './legalContent';

interface SignupWizardProps {
  lang: string;
  initialNickname: string;
  onComplete: (nickname: string, avatarId: number) => void;
}

export function SignupWizard({ lang, initialNickname, onComplete }: SignupWizardProps) {
  const [step, setStep] = useState(0); // 0: Terms, 1: Profile, 2: Intro
  
  // Terms State
  const [terms, setTerms] = useState({ t1: false, t2: false, t3: false });
  const allRequired = terms.t1 && terms.t2;

  // Currently opened legal document (null = none)
  const [openDoc, setOpenDoc] = useState<LegalDocId | null>(null);

  // Profile State
  const [nick, setNick] = useState(initialNickname || 'Guest');
  const [pass, setPass] = useState('');
  const [passConf, setPassConf] = useState('');
  const [avatar, setAvatar] = useState(0);
  
  const isProfileValid = nick.trim().length > 0 && pass.length >= 4 && pass === passConf;

  const translations: Record<string, any> = {
    ko: {
      termsTitle: '서비스 이용 약관',
      termAll: '모두 확인, 동의합니다.',
      term1: '[필수] 개인정보 처리 방침 및 이용 약관 동의',
      term2: '[필수] AI 훈련 데이터 활용 동의 (익명화)',
      term3: '[선택] 마케팅, 이벤트, 안내(이메일/문자) 수신 동의',
      next: '다음',
      profileTitle: '스테이션 연결 설정',
      nicknameInput: '스테이션 닉네임',
      passInput: '비밀번호 설정',
      passConfInput: '비밀번호 확인',
      avatarSelect: '구체 형태(아바타) 선택',
      passMismatch: '비밀번호가 일치하지 않습니다.',
      passLength: '비밀번호는 4자리 이상 입력해주세요.',
      introTitle: '오브 이안 (Orb-Ean)',
      introDesc1: '당신의 감정이 머무는 곳',
      introDesc2: '안전하고 온전한 당신만의 우주가 준비되었습니다.',
      start: '스테이션 입장'
    },
    en: {
      termsTitle: 'Terms of Service',
      termAll: 'Agree to all terms',
      term1: '[Required] Privacy Policy & Terms of Service',
      term2: '[Required] AI Training Data Usage (Anonymized)',
      term3: '[Optional] Marketing & Event Notifications',
      next: 'Next',
      profileTitle: 'Station Connection Setup',
      nicknameInput: 'Station Nickname',
      passInput: 'Set Password',
      passConfInput: 'Confirm Password',
      avatarSelect: 'Select Orb Avatar',
      passMismatch: 'Passwords do not match.',
      passLength: 'Password must be at least 4 characters.',
      introTitle: 'Orb-Ean',
      introDesc1: 'Where your emotions reside',
      introDesc2: 'A safe, complete universe just for you is ready.',
      start: 'Enter Station'
    },
    ja: {
      termsTitle: '利用規約',
      termAll: 'すべてに同意する',
      term1: '[必須] プライバシーポリシー及び利用規約',
      term2: '[必須] AI学習データ活用への同意（匿名化）',
      term3: '[任意] マーケティング・イベント情報受信',
      next: '次へ',
      profileTitle: 'ステーション接続設定',
      nicknameInput: 'ステーションニックネーム',
      passInput: 'パスワード設定',
      passConfInput: 'パスワード確認',
      avatarSelect: 'オーブアバター選択',
      passMismatch: 'パスワードが一致しません。',
      passLength: 'パスワードは4文字以上にしてください。',
      introTitle: 'オブ・イアン (Orb-Ean)',
      introDesc1: 'あなたの感情が留まる場所',
      introDesc2: '安全で完全なあなただけの宇宙が用意されました。',
      start: 'ステーション 입장' // "ステーションへ入場" is better but kept to length.
    }
  };

  const t = translations[lang] || translations.en;

  const toggleAllTerms = () => {
    const newVal = !(terms.t1 && terms.t2 && terms.t3);
    setTerms({ t1: newVal, t2: newVal, t3: newVal });
  };

  const renderTerms = () => (
    <motion.div
      key="terms"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full max-w-sm mx-auto glass rounded-3xl p-8 space-y-8 relative z-10"
    >
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center">{t.termsTitle}</h2>

      <div className="space-y-4">
        <button
          onClick={toggleAllTerms}
          className="w-full flex items-center gap-3 p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors"
        >
          <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${terms.t1 && terms.t2 && terms.t3 ? 'bg-indigo-500 text-white' : 'border border-slate-300 dark:border-slate-500'}`}>
             {(terms.t1 && terms.t2 && terms.t3) && <Check size={14} />}
          </div>
          <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{t.termAll}</span>
        </button>

        <div className="space-y-3 px-2">
           {[
             { id: 't1', text: t.term1, docs: ['privacy', 'terms'] as LegalDocId[] },
             { id: 't2', text: t.term2, docs: ['aiTraining'] as LegalDocId[] },
             { id: 't3', text: t.term3, docs: ['marketing'] as LegalDocId[] },
           ].map((term) => (
             <div key={term.id} className="space-y-1.5">
               <button
                 onClick={() => setTerms(prev => ({ ...prev, [term.id]: !(prev as any)[term.id] }))}
                 className="w-full flex items-center gap-3 text-left text-sm group"
               >
                  <div className={`w-5 h-5 shrink-0 rounded flex items-center justify-center transition-colors ${(terms as any)[term.id] ? 'bg-indigo-500 text-white' : 'border border-slate-300 dark:border-slate-500 group-hover:border-slate-400'}`}>
                     {(terms as any)[term.id] && <Check size={14} />}
                  </div>
                  <span className={`flex-1 transition-colors ${(terms as any)[term.id] ? 'text-slate-700 dark:text-slate-300' : 'text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-400'}`}>{term.text}</span>
               </button>
               <div className="flex flex-wrap gap-x-3 gap-y-1 pl-8">
                  {term.docs.map((docId) => (
                    <button
                      key={docId}
                      type="button"
                      onClick={() => setOpenDoc(docId)}
                      className="text-xs text-indigo-500 dark:text-indigo-300 underline underline-offset-2 hover:text-indigo-600 dark:hover:text-indigo-200 transition-colors"
                    >
                      {getLegalDoc(docId, lang).title} ›
                    </button>
                  ))}
               </div>
             </div>
           ))}
        </div>
      </div>

      <button
        onClick={() => setStep(1)}
        disabled={!allRequired}
        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all disabled:opacity-50 disabled:bg-slate-300 dark:disabled:bg-slate-800 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 disabled:shadow-none"
      >
        {t.next} <ChevronRight size={18} />
      </button>
    </motion.div>
  );

  const renderProfile = () => (
    <motion.div
      key="profile"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full max-w-sm mx-auto glass rounded-3xl p-8 space-y-6 relative z-10"
    >
      <div className="flex items-center justify-center gap-2 mb-2">
        <Shield className="text-indigo-600 dark:text-indigo-400 w-5 h-5" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">{t.profileTitle}</h2>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">{t.nicknameInput}</label>
          <input 
            type="text" 
            value={nick}
            onChange={(e) => setNick(e.target.value)}
            className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500/50 transition-colors"
          />
        </div>

        <div className="space-y-2 pt-2">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">{t.avatarSelect}</label>
          <div className="flex gap-4 p-2 justify-center">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                onClick={() => setAvatar(idx)}
                className={`w-16 h-16 rounded-full border-2 transition-all relative overflow-hidden flex items-center justify-center ${avatar === idx ? 'border-indigo-400 scale-110 shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'border-black/5 dark:border-white/5 hover:border-black/20 dark:hover:border-white/20 hover:scale-105'}`}
              >
                <div className={`absolute inset-0 bg-gradient-to-tr ${idx === 0 ? 'from-blue-500/80 to-indigo-500/80' : idx === 1 ? 'from-rose-500/80 to-orange-500/80' : 'from-emerald-500/80 to-teal-500/80'} blur-md`} />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">{t.passInput}</label>
          <input 
            type="password" 
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500/50 transition-colors"
          />
          {pass.length > 0 && pass.length < 4 && <p className="text-rose-500 dark:text-rose-400 text-xs px-1">{t.passLength}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">{t.passConfInput}</label>
          <input 
            type="password" 
            value={passConf}
            onChange={(e) => setPassConf(e.target.value)}
            className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500/50 transition-colors"
          />
          {passConf.length > 0 && pass !== passConf && <p className="text-rose-500 dark:text-rose-400 text-xs px-1">{t.passMismatch}</p>}
        </div>
      </div>

      <button
        onClick={() => setStep(2)}
        disabled={!isProfileValid}
        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all disabled:opacity-50 disabled:bg-slate-300 dark:disabled:bg-slate-800 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 disabled:shadow-none mt-4"
      >
        {t.next} <ChevronRight size={18} />
      </button>
    </motion.div>
  );

  const renderIntro = () => (
    <motion.div
      key="intro"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="w-full max-w-sm mx-auto text-center space-y-12 relative z-10"
    >
      <div className="space-y-4">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.5, duration: 1 }}
           className="w-24 h-24 mx-auto rounded-full bg-indigo-500/20 flex flex-col items-center justify-center relative overflow-hidden mb-8"
        >
           <div className={`absolute inset-0 bg-gradient-to-tr ${avatar === 0 ? 'from-blue-500/50 to-indigo-500/50' : avatar === 1 ? 'from-rose-500/50 to-orange-500/50' : 'from-emerald-500/50 to-teal-500/50'} blur-xl`} />
           <Sparkles className="relative z-10 text-white w-8 h-8 opacity-80" />
        </motion.div>

        <motion.h1 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 1, duration: 1 }}
           className="text-3xl font-light text-slate-800 dark:text-slate-100 tracking-wider"
        >
          {t.introTitle}
        </motion.h1>
        
        <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 2, duration: 1 }}
           className="space-y-2 text-slate-600 dark:text-slate-400 text-sm leading-relaxed"
        >
          <p>{t.introDesc1}</p>
          <p>{t.introDesc2}</p>
        </motion.div>
      </div>

      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 3.5, duration: 1 }}
        onClick={() => onComplete(nick, avatar)}
        className="w-full py-4 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200 font-medium transition-colors"
      >
        {t.start}
      </motion.button>
    </motion.div>
  );

  return (
    <div className="absolute inset-0 z-40 bg-[#F4F5F9] dark:bg-[#0A0D14] overflow-y-auto overflow-x-hidden custom-scrollbar px-6">
      <BackgroundParticles />
      <div className="min-h-full flex flex-col items-center justify-center py-12">
        <AnimatePresence mode="wait">
          {step === 0 && renderTerms()}
          {step === 1 && renderProfile()}
          {step === 2 && renderIntro()}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {openDoc && <LegalModal docId={openDoc} lang={lang} onClose={() => setOpenDoc(null)} />}
      </AnimatePresence>
    </div>
  );
}
