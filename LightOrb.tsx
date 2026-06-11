import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

interface OrbProps {
  emotion: 'depression' | 'stress' | 'lonely' | 'stable';
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
  effect: string;
}

export function LightOrb({ emotion, state, effect }: OrbProps) {
  const getEmotionColors = () => {
    switch (emotion) {
      case 'depression': return 'from-[#FAD02C] to-[#FFA7A7] shadow-[#FAD02C]/50';
      case 'stress': return 'from-[#3A64FF] to-[#8C52FF] shadow-[#3A64FF]/50';
      case 'lonely': return 'from-[#B39DDB] to-[#E1BEE7] shadow-[#B39DDB]/50';
      case 'stable': return 'from-[#3A64FF] to-[#B39DDB] shadow-[#3A64FF]/50';
      default: return 'from-[#3A64FF] to-[#B39DDB] shadow-[#3A64FF]/50';
    }
  };

  const colors = getEmotionColors();

  // Animation variants depending on state
  const getAnimation = () => {
    switch (state) {
      case 'listening':
        return {
          scale: [1, 1.08, 1],
          opacity: [0.8, 1, 0.8],
          transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' }
        };
      case 'thinking':
        return {
          scale: [0.95, 1.05, 0.95],
          rotate: [0, 180, 360],
          opacity: [0.6, 1, 0.6],
          transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' }
        };
      case 'speaking':
        return {
          scale: [1, 1.02, 0.98, 1],
          opacity: [0.8, 1, 0.9, 0.8],
          transition: { duration: 0.5, repeat: Infinity, ease: 'easeInOut' }
        };
      default: // idle
        return {
          scale: [1, 1.05, 1],
          opacity: [0.7, 1, 0.7],
          transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' }
        };
    }
  };

  return (
    <div className="relative flex items-center justify-center w-full h-[30vh] sm:h-[40vh] my-4 pointer-events-none z-0">
      
      {/* Ambient Outer Glow Layer */}
      <motion.div
        animate={getAnimation()}
        className={`absolute w-40 h-40 sm:w-64 sm:h-64 rounded-full bg-gradient-to-br ${colors} blur-[60px] opacity-40 mix-blend-screen pointer-events-none transition-all duration-1000`}
      />

      {/* Secondary Smoke/Aura Glow */}
      <motion.div
        animate={getAnimation()}
        className={`absolute w-36 h-36 sm:w-56 sm:h-56 rounded-full bg-gradient-to-br ${colors} blur-[30px] opacity-60 mix-blend-screen pointer-events-none transition-all duration-1000`}
      />

      {/* Base Orb */}
      <motion.div
        animate={getAnimation()}
        className={`relative z-10 w-32 h-32 sm:w-48 sm:h-48 rounded-full bg-gradient-to-br ${colors} blur-[8px] opacity-90 shadow-[0_0_80px_currentColor] mix-blend-screen transition-all duration-1000`}
      />
      
      {/* Core Layer for some definition */}
      <motion.div
        animate={state === 'thinking' ? { scale: [0.8, 1, 0.8] } : { scale: [1, 1.05, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-white blur-[12px] opacity-30"
      />

      {/* Effects */}
      {effect === 'galaxy' && (
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute w-40 h-40 sm:w-64 sm:h-64 rounded-full border border-white/10 dark:border-white/5 flex items-center justify-center"
        >
          {/* Star particles */}
          <div className="absolute top-0 w-2 h-2 bg-white rounded-full blur-[1px] shadow-[0_0_5px_white]" />
          <div className="absolute bottom-0 w-1.5 h-1.5 bg-indigo-200 rounded-full blur-[1px] shadow-[0_0_5px_white]" />
          <div className="absolute right-0 w-1 h-1 bg-white rounded-full blur-[1px] shadow-[0_0_5px_white]" />
        </motion.div>
      )}

      {effect === 'auroraGlow' && (
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, -90, -180],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute w-44 h-44 sm:w-64 sm:h-64 rounded-full bg-gradient-to-tr from-emerald-300 via-transparent to-purple-300 blur-[30px] mix-blend-screen"
        />
      )}

      {effect === 'crystal' && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute w-12 h-12 sm:w-20 sm:h-20 bg-gradient-to-br from-white via-indigo-100 to-transparent blur-[2px] rounded-lg rotate-45 shadow-[0_0_20px_white]"
          style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}
        />
      )}
      
      {/* Ripples when listening */}
      {state === 'listening' && (
        <>
          <motion.div
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`absolute w-32 h-32 sm:w-48 sm:h-48 rounded-full border border-white/30`}
          />
          <motion.div
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            className={`absolute w-32 h-32 sm:w-48 sm:h-48 rounded-full border border-white/20`}
          />
        </>
      )}
    </div>
  );
}
