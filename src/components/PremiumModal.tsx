import { X, Sparkles, Download, Headphones, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

interface PremiumModalProps {
  onClose: () => void;
  onSubscribe: () => void;
}

export function PremiumModal({ onClose, onSubscribe }: PremiumModalProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-4 sm:px-0"
    >
      <div className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="relative w-full max-w-md overflow-hidden glass bg-white/70 dark:bg-[#0f172a]/80 border-white/40 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl"
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors z-10">
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-8 relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/20 text-accent mb-4 glow-box">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Ora Premium</h2>
          <p className="text-accent/90 dark:text-[#a78bfa] font-medium mb-1">첫 결제 7일 무료 + 첫 달 1,900원 특가!</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">이후 월 4,900원 • 언제든 해지 가능</p>
        </div>

        <div className="space-y-5 mb-8 relative z-10">
          <div className="flex gap-4 items-start">
            <div className="p-2 rounded-xl bg-accent/10">
              <MessageSquare className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-200">무제한 대화</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">코인 걱정 없이 언제든 편안하게 이야기를 나누세요.</p>
            </div>
          </div>
          <div className="flex gap-4 items-start">
            <div className="p-2 rounded-xl bg-accent/10">
              <Download className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-200">주간 AI 감정 리포트</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">나의 감정 변화를 분석한 리포트를 PDF로 받아보세요.</p>
            </div>
          </div>
          <div className="flex gap-4 items-start">
            <div className="p-2 rounded-xl bg-accent/10">
              <Headphones className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-200">미래형 앰비언트 사운드</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">수면 유도 및 명상을 돕는 맞춤형 ASMR 무제한 스트리밍.</p>
            </div>
          </div>
        </div>

        <button
          onClick={onSubscribe}
          className="w-full py-4 rounded-2xl bg-accent text-white font-medium text-lg hover:bg-accent/90 transition-all glow-box hover:scale-[1.02] relative z-10 shadow-[0_0_20px_rgba(139,92,246,0.3)]"
        >
          무료 체험 시작하기
        </button>

        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
      </motion.div>
    </motion.div>
  );
}
