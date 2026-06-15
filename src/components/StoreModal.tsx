import { X, MonitorPlay, Palette, Hexagon, Check, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface StoreModalProps {
  coins: number;
  activeTheme: string;
  activeEffect: string;
  onClose: () => void;
  onWatchAd: () => void;
  onSelectTheme: (theme: string) => void;
  onSelectEffect: (effect: string) => void;
}

export function StoreModal({ coins, activeTheme, activeEffect, onClose, onWatchAd, onSelectTheme, onSelectEffect }: StoreModalProps) {
  
  const themes = [
    { id: 'default', name: '오리지널 우주', price: 0, gradient: 'from-indigo-300 to-purple-300 dark:from-indigo-900 dark:to-purple-900' },
    { id: 'ocean', name: '심해의 안식처', price: 50, gradient: 'from-cyan-500 to-blue-600' },
    { id: 'aurora', name: '오로라 숲', price: 50, gradient: 'from-emerald-400 to-teal-600' },
    { id: 'sunset', name: '노을 지는 화성', price: 100, gradient: 'from-orange-400 to-rose-600' },
  ];

  const effects = [
    { id: 'none', name: '기본 (효과 없음)', price: 0 },
    { id: 'galaxy', name: '은하수 이펙트', price: 30, desc: '별가루 입자 공전' },
    { id: 'auroraGlow', name: '오로라 글로우', price: 70, desc: '신비로운 빛 잔상' },
    { id: 'crystal', name: '크리스탈 코어', price: 150, desc: '영롱한 보석 코어' },
  ];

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
        className="relative w-full max-w-lg overflow-hidden glass bg-white/70 dark:bg-[#0f172a]/80 border-white/40 dark:border-white/10 rounded-3xl p-6 shadow-2xl max-h-[85vh] flex flex-col"
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors z-10">
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6 relative z-10">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2">
            <Hexagon className="w-5 h-5 text-accent" />
            마음 행성 스토어
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">나만의 심리적 안식처를 꾸며보세요</p>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar pb-2 space-y-6 relative z-10">
          {/* Coin Section */}
          <div className="bg-slate-100/50 dark:bg-black/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-white/20 dark:border-white/5">
            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
              <span className="text-sm text-slate-500 dark:text-slate-400 sm:hidden">보유 코인</span>
              <div className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center shadow-[0_0_10px_rgba(251,191,36,0.3)]">
                  <span className="text-[12px] text-amber-900 font-bold">C</span>
                </div>
                {coins}
              </div>
            </div>
            
            <button 
              onClick={onWatchAd}
              className="flex items-center w-full sm:w-auto justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 dark:bg-slate-800 text-white text-sm font-medium hover:bg-slate-700 transition shadow-lg"
            >
              <MonitorPlay className="w-4 h-4 text-emerald-400" />
              광고 시청 (무료 +5)
            </button>
          </div>

          {/* Planet Themes (Skins) */}
          <div>
            <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
              <Palette className="w-4 h-4 text-accent" />
              환경 테마
            </h3>
            
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {themes.map((theme) => {
                const isActive = activeTheme === theme.id;
                return (
                  <div 
                    key={theme.id}
                    onClick={() => onSelectTheme(theme.id)}
                    className={`relative rounded-2xl overflow-hidden aspect-[4/3] group cursor-pointer border-2 transition-all ${
                      isActive ? 'border-accent shadow-[0_0_15px_rgba(139,92,246,0.3)]' : 'border-white/20 dark:border-white/5 hover:border-accent/50'
                    }`}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} opacity-70`}></div>
                    <div className="absolute inset-0 backdrop-blur-[2px]"></div>
                    <div className="absolute inset-0 flex flex-col justify-end p-3 bg-gradient-to-t from-black/70 to-transparent">
                      <div className="flex items-center justify-between">
                        <span className="text-white font-medium text-sm drop-shadow-md">{theme.name}</span>
                        {isActive && <Check className="w-4 h-4 text-accent drop-shadow-md" />}
                      </div>
                      <span className="text-white/80 text-xs mt-0.5 drop-shadow-md">
                        {theme.price === 0 ? '기본 제공' : `${theme.price} C`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Orb Effects */}
          <div>
            <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              빛의 구체 이펙트
            </h3>
            <div className="space-y-2">
              {effects.map((effect) => {
                const isActive = activeEffect === effect.id;
                return (
                  <div 
                    key={effect.id}
                    onClick={() => onSelectEffect(effect.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      isActive ? 'border-accent bg-accent/5' : 'border-slate-200 dark:border-white/10 hover:border-accent/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-800 dark:text-slate-200 font-medium text-sm">{effect.name}</span>
                        {isActive && <Check className="w-4 h-4 text-accent" />}
                      </div>
                      {effect.desc && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{effect.desc}</p>}
                    </div>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {effect.price === 0 ? '기본 제공' : `${effect.price} C`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
