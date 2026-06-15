import { motion } from 'motion/react';
import { LightOrb } from './LightOrb';

interface LanguageSelectProps {
  lang: string;
  onComplete: (selectedLang: string, nickname: string) => void;
}

export function LanguageSelect({ lang, onComplete }: LanguageSelectProps) {
  const handleSelect = (selectedLang: string) => {
    // Generate anonymous nickname
    const adjectives = selectedLang === 'ko' 
      ? ['푸른', '조용한', '따뜻한', '기적을 기다리는', '밤하늘의', '새벽의'] 
      : selectedLang === 'ja'
      ? ['青い', '静かな', '温かい', '奇跡の', '夜空の', '夜明けの']
      : ['Blue', 'Quiet', 'Warm', 'Miracle', 'Nightsky', 'Dawn'];
    const nouns = selectedLang === 'ko'
      ? ['은하수', '별가루', '위성', '여행자', '안개', '조약돌']
      : selectedLang === 'ja'
      ? ['天の川', '星屑', '衛星', '旅人', '霧', '小石']
      : ['Galaxy', 'Stardust', 'Satellite', 'Traveler', 'Mist', 'Pebble'];
    const num = Math.floor(Math.random() * 900) + 100;
    
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const nickname = selectedLang === 'ko' || selectedLang === 'ja' ? `${adj} ${noun} ${num}호` : `${adj} ${noun} ${num}`;
    
    onComplete(selectedLang, nickname);
  };

  const translations: Record<string, any> = {
    ko: {
      title: '언어 주파수 동기화',
      desc: '당신의 마음에 가장 편안한 언어를 선택해 주세요.\n빛의 구체가 해당 언어로 당신의 이야기를 경청합니다.',
    },
    en: {
      title: 'Language Frequency Sync',
      desc: 'Please select the language most comfortable for your heart.\nThe orb of light will listen to your story in that language.',
    },
    ja: {
      title: '言語周波数の同期',
      desc: 'あなたの心に最も心地よい言語を選んでください。\n光の球体がその言語であなたの物語に耳を傾けます。',
    }
  };

  const t = translations[lang] || translations.en;

  return (
    <div className="absolute inset-0 z-50 overflow-y-auto overflow-x-hidden bg-[#F4F5F9] dark:bg-[#0A0E1A] custom-scrollbar px-6">
      <div className="min-h-full flex flex-col items-center justify-center py-12 text-slate-800 dark:text-slate-200">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm flex flex-col items-center gap-8 my-auto"
      >
        <LightOrb emotion="stable" state="listening" effect="none" />
        
        <div className="text-center space-y-3 mt-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-indigo-200">
            {t.title}
          </h2>
          <p className="text-slate-400 text-sm whitespace-pre-line leading-relaxed">
            {t.desc}
          </p>
        </div>

        <div className="flex flex-col gap-3 w-full mt-6">
          <button onClick={() => handleSelect('ko')} className="w-full py-4 rounded-2xl glass hover:bg-white/10 transition-colors border border-white/5 font-medium tracking-wide shadow-lg text-slate-200">
            한국어 (Korean)
          </button>
          <button onClick={() => handleSelect('en')} className="w-full py-4 rounded-2xl glass hover:bg-white/10 transition-colors border border-white/5 font-medium tracking-wide shadow-lg text-slate-200">
            English
          </button>
          <button onClick={() => handleSelect('ja')} className="w-full py-4 rounded-2xl glass hover:bg-white/10 transition-colors border border-white/5 font-medium tracking-wide shadow-lg text-slate-200">
            日本語 (Japanese)
          </button>
        </div>
      </motion.div>
      </div>
    </div>
  );
}
