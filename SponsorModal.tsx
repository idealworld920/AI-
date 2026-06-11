import { useState } from 'react';
import { X, Sparkles, Star, Globe, Hexagon } from 'lucide-react';
import { motion } from 'motion/react';

interface SponsorModalProps {
  onClose: () => void;
  onSponsor: (tier: number, options?: { skin?: string, badge?: string }) => void;
}

export function SponsorModal({ onClose, onSponsor }: SponsorModalProps) {
  const [tier2Skin, setTier2Skin] = useState('nebula_purple');
  const [tier3Skin, setTier3Skin] = useState('core_gold');
  const [tier3Badge, setTier3Badge] = useState('founder');
  const [code, setCode] = useState('');

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-4 sm:px-0 py-8 overflow-y-auto"
    >
      <div className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 20, opacity: 0 }}
        transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
        className="relative w-full max-w-lg overflow-hidden glass bg-[#F4F5F9]/90 dark:bg-[#0A0D14]/90 border-black/5 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl my-auto z-10"
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors z-10 hover:rotate-90 duration-300">
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6 relative z-10 mt-2">
          <motion.div 
            animate={{ 
              boxShadow: ['0 0 15px rgba(99,102,241,0.2)', '0 0 30px rgba(99,102,241,0.5)', '0 0 15px rgba(99,102,241,0.2)']
            }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 mb-4"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-8 h-8" />
            </motion.div>
          </motion.div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2 tracking-tight">오브 이안 후원 패키지</h2>
          <p className="text-indigo-600 dark:text-indigo-400 font-medium mb-1">Play Store 정식 출시 전 특별 얼리버드 혜택</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">당신의 빛으로 프로젝트를 지지해주세요.</p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-4 relative z-10"
        >
          {/* Tier 1 */}
          <motion.div variants={itemVariants} className="p-5 rounded-2xl bg-white dark:bg-white/5 border border-black/5 dark:border-white/10 hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-colors group">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                <motion.div 
                  whileHover={{ rotate: 180 }}
                  transition={{ duration: 0.3 }}
                  className="p-1.5 rounded-lg bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400"
                >
                  <Star className="w-4 h-4" />
                </motion.div>
                <h3 className="font-bold text-slate-800 dark:text-slate-200">☕ 티어 1: 별가루 후원</h3>
              </div>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">3,900원</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">응원하는 마음으로 가볍게 참여할 1020 학생들 권장</p>
            <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-1.5 mb-4">
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 mt-0.5">•</span> 정식 출시 후 무제한 대화 7일 패스
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 mt-0.5">•</span> 앱 내 명예의 전당 익명 박제
              </li>
            </ul>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSponsor(1)}
              className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-300 transition-colors"
            >
              선택하기
            </motion.button>
          </motion.div>

          {/* Tier 2 */}
          <motion.div variants={itemVariants} className="p-5 rounded-2xl bg-white dark:bg-white/5 border border-black/5 dark:border-white/10 hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-colors group relative overflow-hidden">
            <div className="flex justify-between items-start mb-3 relative z-10">
              <div className="flex items-center gap-2">
                <motion.div 
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                >
                  <Globe className="w-4 h-4" />
                </motion.div>
                <h3 className="font-bold text-slate-800 dark:text-slate-200">🪐 티어 2: 오로라 후원</h3>
              </div>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">10,000원</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 relative z-10">빛의 구체 커스텀 비주얼과 기능에 관심 많은 2030 얼리어답터</p>
            <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-1.5 mb-3 relative z-10">
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 mt-0.5">•</span> 프리미엄 정기 구독 1개월권
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 mt-0.5">•</span> <span className="font-medium text-emerald-600 dark:text-emerald-400">[후원자 한정판]</span> 네뷸라 오로라 구체 스킨
              </li>
            </ul>
            <div className="flex items-center gap-2 mb-4 relative z-10">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400 text-nowrap">스킨 선택:</span>
              <select 
                value={tier2Skin} 
                onChange={(e) => setTier2Skin(e.target.value)}
                className="w-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg px-2 py-1.5 border-none outline-none appearance-none cursor-pointer"
              >
                <option value="nebula_purple">네뷸라 퍼플</option>
                <option value="aurora_green">오로라 그린</option>
                <option value="stardust_blue">스타더스트 블루</option>
              </select>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSponsor(2, { skin: tier2Skin })}
              className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-500/20 dark:hover:text-emerald-400 transition-colors relative z-10"
            >
              선택하기
            </motion.button>
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-emerald-500/10 dark:group-hover:bg-emerald-500/20 transition-colors duration-500"></div>
          </motion.div>

          {/* Tier 3 */}
          <motion.div variants={itemVariants} className="p-5 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border-2 border-indigo-500/50 relative overflow-hidden shadow-[0_0_15px_rgba(99,102,241,0.1)] hover:border-indigo-400 transition-colors group">
            <div className="flex justify-between items-start mb-3 relative z-10">
              <div className="flex items-center gap-2">
                <motion.div 
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="p-1.5 rounded-lg bg-indigo-500 text-white shadow-md shadow-indigo-500/30"
                >
                  <Hexagon className="w-4 h-4" />
                </motion.div>
                <h3 className="font-bold text-indigo-900 dark:text-indigo-100">🌌 티어 3: 코어 튜너 후원</h3>
              </div>
              <span className="font-bold text-indigo-600 dark:text-indigo-400 mt-1">20,000원</span>
            </div>
            <p className="text-xs text-indigo-700/80 dark:text-indigo-300/80 mb-3 relative z-10">이 앱의 헤비 유저가 될 준비가 되었거나, 프로젝트를 깊이 지지하는 핵심 후원자</p>
            <ul className="text-sm text-indigo-900 dark:text-indigo-100 space-y-2 mb-3 relative z-10 font-medium">
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 mt-0.5">•</span> 프리미엄 정기 구독 2개월권 (또는 구독권 2장)
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 mt-0.5">•</span> <span className="text-amber-600 dark:text-amber-400">[영구 소장]</span> 창조주 전용 VIP 빛의 구체 코어 스킨 + 프로필 뱃지
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 mt-0.5">•</span> 앱 내 우선 피드백권: 정식 출시 후 원하는 기능 우선순위 반영
              </li>
            </ul>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-5 relative z-10">
              <div className="flex flex-1 items-center gap-2">
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 text-nowrap">스킨:</span>
                <select 
                  value={tier3Skin} 
                  onChange={(e) => setTier3Skin(e.target.value)}
                  className="w-full text-xs font-medium text-white bg-indigo-600/80 dark:bg-indigo-500/80 rounded-lg px-2 py-1.5 border-none outline-none appearance-none cursor-pointer"
                >
                  <option value="core_gold">코어 골드</option>
                  <option value="supernova_red">슈퍼노바 레드</option>
                  <option value="celestial_platinum">셀레스티얼 플래티넘</option>
                </select>
              </div>
              <div className="flex flex-1 items-center gap-2">
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 text-nowrap">뱃지:</span>
                <select 
                  value={tier3Badge} 
                  onChange={(e) => setTier3Badge(e.target.value)}
                  className="w-full text-xs font-medium text-white bg-indigo-600/80 dark:bg-indigo-500/80 rounded-lg px-2 py-1.5 border-none outline-none appearance-none cursor-pointer"
                >
                  <option value="founder">✨ 창조주</option>
                  <option value="tuner">🛠️ 코어 튜너</option>
                  <option value="pioneer">🚀 선구자</option>
                </select>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSponsor(3, { skin: tier3Skin, badge: tier3Badge })}
              className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-500/30 relative z-10 overflow-hidden"
            >
              <motion.div
                animate={{ x: [-100, 400] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
                className="absolute inset-0 w-1/3 bg-white/20 -skew-x-12"
                style={{ filter: 'blur(8px)' }}
              />
              선택하기
            </motion.button>
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500/5 to-purple-500/5 dark:from-indigo-500/10 dark:to-purple-500/10 pointer-events-none"></div>
            <motion.div 
              animate={{ opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute bottom-0 right-0 w-40 h-40 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full blur-3xl translate-y-1/3 translate-x-1/3 pointer-events-none group-hover:bg-indigo-500/20 group-hover:dark:bg-indigo-500/30 transition-colors duration-500"
            ></motion.div>
          </motion.div>
        </motion.div>

        {/* Survey (No Sponsor) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, type: "spring" }}
          className="mt-6 pt-5 relative z-10 text-center"
        >
          <div className="bg-slate-100 dark:bg-slate-800/50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">후원이 부담스러우신가요?</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">간단한 설문조사를 통해 의견을 나눠주셔도 큰 힘이 됩니다.</p>
            </div>
            <a 
              href="https://docs.google.com/forms/d/e/1FAIpQLSf3f0bOBGu3cPOSd-CdrhqZo8oQUlVWDc_6AM3NNSFxxGcTQQ/viewform"
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors shadow-sm whitespace-nowrap"
            >
              설문조사 참여하기
            </a>
          </div>
        </motion.div>

        {/* Code Input */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, type: "spring" }}
          className="mt-6 pt-6 border-t border-black/5 dark:border-white/5 relative z-10"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">🎁</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">받으신 코드가 있나요?</span>
          </div>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="구독권 또는 스킨 코드를 입력하세요"
              spellCheck={false}
              className="flex-1 bg-white/50 dark:bg-black/20 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white placeholder:text-slate-400"
            />
            <button 
              onClick={() => {
                if (!code.trim()) return;
                if (code.toUpperCase() === 'ORB_IAN_VIP' || code.toUpperCase() === 'TESTCODE') {
                  alert('🎉 VIP 코드가 확인되었습니다! 프리미엄 구독과 특별한 빛의 구체 스킨이 활성화됩니다.');
                  onSponsor(3, { skin: 'celestial_platinum', badge: 'tuner' });
                } else {
                  alert('유효하지 않은 코드이거나 이미 사용된 코드입니다.');
                }
                setCode('');
              }}
              className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors"
            >
              확인
            </button>
          </div>
        </motion.div>

      </motion.div>
    </motion.div>
  );
}
