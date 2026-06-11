import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LightOrb } from './LightOrb';

interface OnboardingProps {
  onComplete: (result: { type: string; color: string; prompt: string; hz: number }) => void;
  lang: string;
}

export function Onboarding({ onComplete, lang }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const handleNext = (answerIndex: number) => {
    const newAnswers = [...answers, answerIndex];
    setAnswers(newAnswers);
    
    if (step < 3) {
      setStep(step + 1);
    } else {
      calculateResult(newAnswers);
    }
  };

  const calculateResult = (finalAnswers: number[]) => {
    const q1 = finalAnswers[0];
    const q2 = finalAnswers[1];
    const q3 = finalAnswers[2];

    let type = 'normal';
    let color = 'default';
    let prompt = '';
    let hz = Math.floor(Math.random() * (120 - 40) + 40);

    if (q1 === 0 || q2 === 0) {
      type = 'stress';
      color = 'stress';
      prompt = '사용자가 스트레스/불안이 높습니다. 호흡을 유도하고 침착하며 차분한 어조로 대응하세요.';
      hz = Math.floor(Math.random() * (150 - 100) + 100);
    } else if (q1 === 1 || q2 === 1) {
      type = 'depression';
      color = 'depression';
      prompt = '사용자가 우울/무기력 상태입니다. 온기를 전하는 따뜻한 어조로, 자존감을 높여주는 문장을 사용하세요.';
      hz = Math.floor(Math.random() * (40 - 20) + 20);
    } else if (q1 === 2 || q2 === 2) {
      type = 'lonely';
      color = 'lonely';
      prompt = '사용자가 외로움/공허함을 느끼고 있습니다. 친근하고 다정한 친구 같은 어조로 적극적인 리액션을 해주세요.';
      hz = Math.floor(Math.random() * (80 - 60) + 60);
    } else {
      type = 'stable';
      color = 'stable';
      prompt = '사용자가 비교적 안정적인 상태입니다. 차분하고 열린 태도로 대화를 나누세요.';
      hz = Math.floor(Math.random() * (100 - 80) + 80);
    }

    if (q3 === 0) prompt += ' 무조건적인 위로와 공감을 최우선으로 해주세요.';
    else if (q3 === 1) prompt += ' 문제 상황에 대해 감정적 동요 없이 이성적으로 정리해주고 가이드해주세요.';
    else if (q3 === 2) prompt += ' 섣부른 조언보다는 가만히 경청하며 사용자가 스스로 감정을 풀 수 있게 도와주세요.';

    onComplete({ type, color, prompt, hz });
  };

  return (
    <div className="absolute inset-0 z-50 overflow-y-auto overflow-x-hidden bg-[#F4F5F9] dark:bg-[#0A0E1A] custom-scrollbar px-6">
      <div className="min-h-full flex flex-col items-center justify-center py-12 text-slate-800 dark:text-slate-200">
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div 
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center w-full max-w-md flex flex-col items-center my-auto"
          >
            <LightOrb emotion="stable" state="idle" effect="none" />
            <h2 className="text-xl font-bold mb-4 mt-8 text-slate-800 dark:text-slate-200">빛의 조율 (Tuning your Orb)</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-12 leading-relaxed whitespace-pre-line">
              반갑습니다. 이곳은 당신의 마음을 비추는 공간입니다.{'\n'}
              당신과 더 깊이 대화할 수 있도록,{'\n'}먼저 당신의 주파수를 확인해 볼게요.
            </p>
            <button 
              onClick={() => handleNext(-1)}
              className="px-8 py-4 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 font-medium hover:bg-indigo-500/20 dark:hover:bg-indigo-500/30 transition-colors glow-box"
            >
              구체 터치하기
            </button>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div 
            key="q1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-md"
          >
            <h3 className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mb-2 tracking-widest text-center">Step 1 / 3</h3>
            <h2 className="text-lg font-medium text-slate-800 dark:text-slate-100 mb-8 text-center leading-relaxed">
              지금 당신의 마음을 방에 비유한다면,<br/>어떤 상태인가요?
            </h2>
            <div className="space-y-3">
              {[
                '물건이 어지럽게 널려 있어 정신없는 방',
                '불이 꺼진 채 사방이 고요하고 적막한 방',
                '문이 활짝 열려 있어 찬 바람이 들어오는 방',
                '아늑하고 정돈되어 평온한 방'
              ].map((text, i) => (
                <button 
                  key={i}
                  onClick={() => handleNext(i)}
                  className="w-full p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 hover:border-indigo-400/50 transition-all text-left text-sm text-slate-700 dark:text-slate-300"
                >
                  {text}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="q2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-md"
          >
            <h3 className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mb-2 tracking-widest text-center">Step 2 / 3</h3>
            <h2 className="text-lg font-medium text-slate-800 dark:text-slate-100 mb-8 text-center leading-relaxed">
              최근 밤에 침대에 누웠을 때,<br/>머릿속을 채우는 생각의 속도는 어떤가요?
            </h2>
            <div className="space-y-3">
              {[
                '고속도로를 달리는 차처럼 생각이 멈추지 않는다',
                '느린 달팽이처럼 아무 생각도 하고 싶지 않다',
                '과거의 특정 장면이 리플레이 필름처럼 반복된다',
                '잔잔한 호수처럼 금방 잠에 든다'
              ].map((text, i) => (
                <button 
                  key={i}
                  onClick={() => handleNext(i)}
                  className="w-full p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 hover:border-indigo-400/50 transition-all text-left text-sm text-slate-700 dark:text-slate-300"
                >
                  {text}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="q3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-md"
          >
            <h3 className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mb-2 tracking-widest text-center">Step 3 / 3</h3>
            <h2 className="text-lg font-medium text-slate-800 dark:text-slate-100 mb-8 text-center leading-relaxed">
              오늘 밤, 이 빛의 구체에게<br/>어떤 이야기를 듣고 싶나요?
            </h2>
            <div className="space-y-3">
              {[
                '"네 잘못이 아니야"라는 따뜻한 무조건적 위로',
                '복잡한 문제를 정리해 줄 이성적인 가이드',
                '그저 말없이 내 이야기를 가만히 들어주는 것'
              ].map((text, i) => (
                <button 
                  key={i}
                  onClick={() => handleNext(i)}
                  className="w-full p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 hover:border-indigo-400/50 transition-all text-left text-sm text-slate-700 dark:text-slate-300"
                >
                  {text}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
