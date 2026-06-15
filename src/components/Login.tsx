import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { LightOrb } from './LightOrb';
import { LegalModal } from './LegalModal';
import { getLegalDoc, LegalDocId } from './legalContent';

interface LoginProps {
  onLogin: () => void;
  lang: string;
}

const translations: Record<string, any> = {
  ko: {
    title: '마음 스테이션 탑승 승인',
    subtitle: 'Access Authorization',
    desc: '당신만의 비밀을 안전하게 보관할 공간을 준비 중입니다.',
    start: '시작하기 (베타 버전)',
    connecting: '보안 채널 연결 중...',
    success: '성공적으로 연결되었습니다. 본인 인증 완료. 안전 서버로 이동합니다.',
    secureNote: '당신의 고민은 단말기에 암호화되어 안전하게 보관됩니다.'
  },
  en: {
    title: 'Mind Station Access',
    subtitle: 'Access Authorization',
    desc: 'Preparing a secure space to keep your secrets safe.',
    start: 'Start (Beta Version)',
    connecting: 'Establishing secure channel...',
    success: 'Successfully connected. Navigating to the secure server.',
    secureNote: 'Your worries are encrypted and safely stored on your device.'
  },
  ja: {
    title: 'マインドステーション・アクセス',
    subtitle: 'Access Authorization',
    desc: '秘密を安全に保管する空間を準備しています。',
    start: 'はじめる (ベータ版)',
    connecting: '暗号化チャンネルを構築中...',
    success: '接続に成功しました。安全なサーバーに移動します。',
    secureNote: 'あなたの悩みは端末に暗号化され安全に保管されます。'
  }
};

export function Login({ onLogin, lang }: LoginProps) {
  const [connecting, setConnecting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [openDoc, setOpenDoc] = useState<LegalDocId | null>(null);

  const t = translations[lang as 'ko' | 'en' | 'ja'] || translations.en;

  const handleLogin = () => {
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      setSuccess(true);
      setTimeout(() => {
        onLogin();
      }, 2500);
    }, 1500);
  };

  return (
    <div className="absolute inset-0 z-50 overflow-y-auto overflow-x-hidden bg-[#F4F5F9] dark:bg-[#0A0E1A] custom-scrollbar">
      
      {/* Background ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-50">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-900/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-900/20 rounded-full blur-[100px]" />
      </div>

      <div className="min-h-full flex flex-col items-center justify-center px-6 py-12 text-slate-800 dark:text-slate-200">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="relative z-10 flex flex-col items-center w-full max-w-sm my-auto"
      >
        <div className="mb-12 cursor-pointer" onClick={handleLogin}>
          <LightOrb emotion="stable" state={connecting ? 'thinking' : 'idle'} effect="none" />
        </div>

        <div className="text-center space-y-4 w-full">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-2xl sm:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-indigo-200"
          >
            {t.title}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="text-xs tracking-[0.2em] text-blue-400 uppercase font-mono"
          >
            {t.subtitle}
          </motion.p>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-slate-400 text-sm mt-4 min-h-[40px]"
          >
            {t.desc}
          </motion.p>
          
          <div className="h-6" />

          {success ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass p-6 rounded-2xl border border-white/10 shadow-2xl"
            >
              <p className="text-sm leading-relaxed text-slate-300 font-medium">
                {t.success}
              </p>
              <div className="mt-4 flex justify-center">
                <div className="w-6 h-6 rounded-full border-2 border-accent border-t-transparent animate-spin" />
              </div>
            </motion.div>
          ) : connecting ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 flex flex-col items-center justify-center gap-4"
            >
              <div className="w-8 h-8 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
              <p className="text-sm text-indigo-300 animate-pulse font-mono tracking-widest">{t.connecting}</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.8 }}
              className="flex flex-col gap-3 w-full"
            >
              <button 
                onClick={handleLogin} 
                className="relative group w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-600/20"
              >
                {t.start}
              </button>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            className="pt-8 space-y-1 text-center"
          >
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-500">{t.secureNote}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              <button
                type="button"
                onClick={() => setOpenDoc('privacy')}
                className="underline underline-offset-2 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors"
              >
                {getLegalDoc('privacy', lang).title}
              </button>
              <span className="mx-1.5 opacity-60">&amp;</span>
              <button
                type="button"
                onClick={() => setOpenDoc('anonymity')}
                className="underline underline-offset-2 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors"
              >
                {getLegalDoc('anonymity', lang).title}
              </button>
            </p>
          </motion.div>

        </div>
      </motion.div>
      </div>

      <AnimatePresence>
        {openDoc && <LegalModal docId={openDoc} lang={lang} onClose={() => setOpenDoc(null)} />}
      </AnimatePresence>
    </div>
  );
}
