/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Moon, Sun, ArrowDown, Home, Activity, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PremiumModal } from './components/PremiumModal';
import { StoreModal } from './components/StoreModal';
import { LightOrb } from './components/LightOrb';
import { Login } from './components/Login';
import { LanguageSelect } from './components/LanguageSelect';
import { SignupWizard } from './components/SignupWizard';
import { Onboarding } from './components/Onboarding';
import { TypewriterText } from './components/TypewriterText';
import { BackgroundParticles } from './components/BackgroundParticles';
import { SettingsModal } from './components/SettingsModal';
import { CommunityTab } from './components/CommunityTab';
import { SponsorModal } from './components/SponsorModal';

interface Msg {
  id: string;
  role: 'user' | 'ai';
  text: string;
  emotion?: string;
}

export default function App() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // BM & Visual States
  const [coins, setCoins] = useState(10);
  const [isPremium, setIsPremium] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [showSponsorModal, setShowSponsorModal] = useState(false);
  const [activeTheme, setActiveTheme] = useState('default');
  const [activeEffect, setActiveEffect] = useState('none');
  const [lang, setLang] = useState('ko');
  const [nickname, setNickname] = useState('');
  const [avatarId, setAvatarId] = useState(0);

  // Orb States
  const [view, setView] = useState<'login' | 'langSync' | 'signup' | 'onboarding' | 'result' | 'home' | 'chat' | 'community'>('login');
  const [orbEmotion, setOrbEmotion] = useState<'depression' | 'stress' | 'lonely' | 'stable'>('stable');
  const [orbState, setOrbState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [personaDef, setPersonaDef] = useState({ type: '', color: '', prompt: '', hz: 0 });
  const [isTyping, setIsTyping] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const applyThemeMode = (mode: string) => {
    if (mode === 'light') document.documentElement.classList.remove('dark');
    else if (mode === 'dark') document.documentElement.classList.add('dark');
    else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    }
  };

  const applyFontFamily = (font: string) => {
    // Default to Pretendard until the user explicitly chooses another font.
    let value = 'var(--font-pretendard)';
    if (font === 'myeongjo') value = 'var(--font-myeongjo)';
    else if (font === 'gowun') value = 'var(--font-gowun)';
    else if (font === 'jua') value = 'var(--font-jua)';
    document.documentElement.style.setProperty('--app-font', value);
  };

  // Load initially from local storage
  useEffect(() => {
    // Detect system language
    if (navigator.language && !navigator.language.startsWith('ko')) {
      setLang('en');
    }

    const savedProfile = localStorage.getItem('userProfile');
    const saved = localStorage.getItem('personaDef');
    
    // Check settings
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        if (parsed.themeMode) applyThemeMode(parsed.themeMode);
        else applyThemeMode('system');

        if (parsed.fontFamily) applyFontFamily(parsed.fontFamily);
        else applyFontFamily('pretendard');
      } catch (e) { applyThemeMode('system'); applyFontFamily('pretendard'); }
    } else {
      applyThemeMode('system');
      applyFontFamily('pretendard');
    }

    if (saved && savedProfile) {
      const parsedProfile = JSON.parse(savedProfile);
      setNickname(parsedProfile.nickname);
      setAvatarId(parsedProfile.avatar || 0);
      setLang(parsedProfile.lang);
      
      const parsed = JSON.parse(saved);
      setPersonaDef(parsed);
      setActiveTheme(parsed.color);
      setView('home'); 
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (!isLoading && !isTyping) {
      if (input.trim().length > 0) {
        setOrbState('listening');
      } else {
        setOrbState('idle');
      }
    }
  }, [input, isLoading, isTyping]);

  const handleSend = async (forcedText?: string | any) => {
    const textToUse = typeof forcedText === 'string' ? forcedText : input;
    const userText = textToUse.trim();
    if (!userText || isLoading || isTyping) return;
    
    if (!isPremium && coins <= 0) {
      setShowStoreModal(true);
      return;
    }

    const newMsg: Msg = { id: Date.now().toString(), role: 'user', text: userText };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setIsLoading(true);
    setOrbState('thinking'); // Similar to ROTATE / WAVE
    
    if (!isPremium) {
      setCoins(prev => prev - 1);
    }

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, personaPrompt: personaDef.prompt, lang }),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Server error');
      
      let mappedEmotion = 'stable';
      if (data.detected_emotion === 'STRESS') mappedEmotion = 'stress';
      if (data.detected_emotion === 'DEPRESSION') mappedEmotion = 'depression';
      if (data.detected_emotion === 'LONELY') mappedEmotion = 'lonely';
      if (data.detected_emotion === 'CALM') mappedEmotion = 'stable';

      setOrbEmotion(mappedEmotion as any);
      setActiveTheme(mappedEmotion); // Smooth CSS color transition
      
      let mappedAction = 'speaking';
      if (data.orb_action === 'ROTATE') mappedAction = 'thinking';
      if (data.orb_action === 'SHRINK') mappedAction = 'idle';
      if (data.orb_action === 'WAVE') mappedAction = 'listening';
      if (data.orb_action === 'PULSE') mappedAction = 'speaking';
      setOrbState(mappedAction as any);
      
      setIsTyping(true);
      
      const aiMsg: Msg = { id: (Date.now() + 1).toString(), role: 'ai', text: data.reply, emotion: mappedEmotion };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: Msg = { id: (Date.now() + 1).toString(), role: 'ai', text: '지금은 연결이 잠시 끊어졌어요. 잠시 후에 다시 시도해 주시겠어요?' };
      setMessages(prev => [...prev, errorMsg]);
      setIsTyping(true);
      setOrbState('idle');
    } finally {
      setIsLoading(false);
    }
  };

  const setInitialChatMessage = () => {
    let introText = "조율이 끝났습니다. 당신의 에너지 상태에 맞춰 제 빛을 맞추었어요. 오늘 어떤 이야기를 나누고 싶으신가요?";
    
    if(personaDef.type === 'depression') {
        introText = "조율이 끝났습니다. 지금 내 안의 빛은 당신의 지친 마음을 닮아 따뜻한 온기를 품고 있어요. 오늘 밤, 당신을 가장 무겁게 짓누르고 있는 생각은 무엇인가요? 이야기하지 않고 그저 가만히 머물다 가셔도 좋아요.";
    } else if(personaDef.type === 'stress') {
        introText = "조율이 끝났습니다. 당신의 가빠진 호흡에 맞춰 제 빛도 차분하게 가라앉혔습니다. 지금 당신의 마음을 가장 복잡하게 만드는 것은 무엇인가요?";
    } else if(personaDef.type === 'lonely') {
        introText = "조율이 끝났습니다. 텅 빈 듯한 당신의 공간을 제 은은한 빛으로 채워볼게요. 당신의 곁에 제가 머물고 있습니다. 어떤 이야기든 편하게 들려주세요.";
    }
    
    const initialEmotion = personaDef.type === 'depression' ? 'depression' : personaDef.type === 'stress' ? 'stress' : personaDef.type === 'lonely' ? 'lonely' : 'stable';
    
    setMessages([{
      id: '1',
      role: 'ai',
      text: introText,
      emotion: initialEmotion
    }]);
    setOrbEmotion(initialEmotion as any);
    setActiveTheme(initialEmotion); // Initial theme match
    setIsTyping(true);
    setOrbState('speaking');
  };

  const getThemeClasses = () => {
    switch(activeTheme) {
      case 'stress': return { bg: 'bg-[#F4F5F9] dark:bg-[#0A0E1A]', blob1: 'bg-[#3A64FF]/40 dark:bg-[#3A64FF]/80', blob2: 'bg-[#B39DDB]/40 dark:bg-[#3A64FF]/50', gradient: 'from-[#F4F5F9] via-[#F4F5F9] to-transparent dark:from-[#0A0E1A] dark:via-[#0A0E1A]' };
      case 'depression': return { bg: 'bg-[#F4F5F9] dark:bg-[#0A0E1A]', blob1: 'bg-[#FAD02C]/40 dark:bg-[#FAD02C]/80', blob2: 'bg-[#3A64FF]/20 dark:bg-[#FAD02C]/30', gradient: 'from-[#F4F5F9] via-[#F4F5F9] to-transparent dark:from-[#0A0E1A] dark:via-[#0A0E1A]' };
      case 'lonely': return { bg: 'bg-[#F4F5F9] dark:bg-[#0A0E1A]', blob1: 'bg-[#B39DDB]/40 dark:bg-[#B39DDB]/80', blob2: 'bg-[#3A64FF]/30 dark:bg-[#B39DDB]/50', gradient: 'from-[#F4F5F9] via-[#F4F5F9] to-transparent dark:from-[#0A0E1A] dark:via-[#0A0E1A]' };
      case 'stable': return { bg: 'bg-[#F4F5F9] dark:bg-[#0A0E1A]', blob1: 'bg-[#3A64FF]/30 dark:bg-[#3A64FF]/50', blob2: 'bg-[#B39DDB]/30 dark:bg-[#B39DDB]/40', gradient: 'from-[#F4F5F9] via-[#F4F5F9] to-transparent dark:from-[#0A0E1A] dark:via-[#0A0E1A]' };
      default: return { bg: 'bg-[#F4F5F9] dark:bg-[#0A0E1A]', blob1: 'bg-[#3A64FF]/30 dark:bg-[#3A64FF]/50', blob2: 'bg-[#B39DDB]/30 dark:bg-[#B39DDB]/40', gradient: 'from-[#F4F5F9] via-[#F4F5F9] to-transparent dark:from-[#0A0E1A] dark:via-[#0A0E1A]' };
    }
  };
  const themeClasses = getThemeClasses();

  if (view === 'login') {
    return (
      <Login 
        lang={lang} 
        onLogin={() => {
          setView('langSync');
        }} 
      />
    );
  }

  if (view === 'langSync') {
    return (
      <LanguageSelect 
        lang={lang} 
        onComplete={(selectedLang, nick) => {
          setNickname(nick);
          setLang(selectedLang);
          setView('signup');
        }} 
      />
    );
  }

  if (view === 'signup') {
    return (
      <SignupWizard
        lang={lang}
        initialNickname={nickname}
        onComplete={(newNick, newAvatarId) => {
          setNickname(newNick);
          setAvatarId(newAvatarId);
          localStorage.setItem('userProfile', JSON.stringify({ nickname: newNick, lang, avatar: newAvatarId }));
          setView('onboarding');
        }}
      />
    );
  }

  if (view === 'onboarding') {
    return (
      <Onboarding 
        lang={lang}
        onComplete={(res) => {
          setPersonaDef(res);
          setActiveTheme(res.color);
          localStorage.setItem('personaDef', JSON.stringify(res));
          setView('result');
        }}
      />
    );
  }

  if (view === 'result') {
    return (
      <div className={`relative flex flex-col h-[100dvh] overflow-y-auto overflow-x-hidden custom-scrollbar transition-colors duration-1000 ${themeClasses.bg}`}>
        <BackgroundParticles />
        <main className="relative z-10 flex-1 w-full max-w-md mx-auto flex flex-col justify-center px-6 py-12 min-h-max">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-3xl p-8 text-center space-y-6 shadow-2xl"
          >
            <LightOrb emotion="stable" state="idle" effect="none" />
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">조율 완료</h2>
              <p className="text-slate-600 dark:text-slate-300">
                당신의 마음 주파수는 현재 <span className="font-bold text-accent">{personaDef.hz}Hz</span>로<br/>
                {personaDef.type === 'stress' ? '조금 불안정한 상태입니다.' : 
                 personaDef.type === 'depression' ? '에너지가 식어있는 상태입니다.' : 
                 personaDef.type === 'lonely' ? '공허함이 있는 상태입니다.' : '평안한 상태입니다.'}
              </p>
            </div>
            
            <div className="pt-6 border-t border-slate-200 dark:border-white/10 space-y-4">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                주간 감정 리포트를 통해 주파수의 안정을 추적해 보세요.
              </p>
              <button 
                onClick={() => {
                  setView('home');
                }}
                className="w-full py-3 rounded-2xl bg-accent text-white font-medium hover:bg-accent/90 transition-colors shadow-lg shadow-accent/20"
              >
                마음 치유 스테이션에 입장하기
              </button>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col h-[100dvh] overflow-y-auto overflow-x-hidden custom-scrollbar text-slate-800 dark:text-slate-200 transition-colors duration-700 ${themeClasses.bg}`}>
      
      {view !== 'community' && <BackgroundParticles />}
      
      {/* Background Fluid Shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            x: [0, 40, 0],
            y: [0, -40, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className={`absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full opacity-30 dark:opacity-20 blur-[120px] transition-colors duration-1000 ${themeClasses.blob1}`}
        />
        <motion.div
          animate={{
            x: [0, -30, 0],
            y: [0, 50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className={`absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full opacity-30 dark:opacity-20 blur-[120px] transition-colors duration-1000 ${themeClasses.blob2}`}
        />
        
        {/* Active listening glow indicator */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 0.4, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[40%] rounded-full blur-[150px] bg-accent dark:opacity-30"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Header */}
      {view === 'chat' && (
        <header className="relative z-10 flex items-center justify-between p-4 md:p-6 w-full max-w-4xl mx-auto mb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setView('home')}
              className="p-2 -ml-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors focus:outline-none"
            >
              <Home className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass border border-accent/20 shadow-[0_0_10px_rgba(139,92,246,0.1)]">
              <Activity className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{personaDef.hz || 42}Hz</span>
            </div>
          </div>
        </header>
      )}

      {view === 'home' ? (
        <main className="relative z-10 flex-1 w-full max-w-md md:max-w-xl mx-auto flex flex-col justify-center px-6 pb-12">
          
          {/* Welcome Text */}
          <div className="absolute top-6 left-0 right-0 w-full px-6 flex justify-between items-center z-30">
             <p className="text-sm md:text-base font-medium text-[#b6e498] dark:text-[#b6e498]">
               {nickname}
             </p>
             <button
               onClick={() => setShowSettingsModal(true)}
               className="p-2 md:p-3 -mr-2 md:-mr-3 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors focus:outline-none"
             >
               <Settings className="w-5 h-5 md:w-6 md:h-6 text-slate-500 dark:text-slate-400" />
             </button>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center w-full mt-10 md:mt-16">
            <LightOrb emotion={orbEmotion} state={orbState} effect={activeEffect} />
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 1 }}
              className="mt-8 md:mt-12 text-lg sm:text-xl md:text-2xl text-center text-[#e5c339] dark:text-[#e5c339] font-medium tracking-wide"
            >
              오늘 밤, 당신의 마음은 어떤 색인가요?
            </motion.p>
          </div>
          
          <div className="w-full space-y-3 md:space-y-4 mt-12 md:mt-16 z-20">
            <button 
              onClick={() => {
                if (messages.length === 0) {
                  setInitialChatMessage();
                }
                setView('chat');
              }}
              className="w-full py-4 md:py-5 rounded-2xl bg-accent/20 dark:bg-accent/30 text-accent font-semibold text-lg hover:bg-accent hover:text-white transition-all duration-300 glow-box"
            >
              대화 시작하기
            </button>
            <div className="grid grid-cols-2 gap-3 md:gap-4 w-full">
              <button 
                onClick={() => setView('community')}
                className="py-3 md:py-4 rounded-2xl glass text-slate-600 dark:text-slate-300 font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300 flex items-center justify-center gap-2"
              >
                성운의 광장
              </button>
              <button className="py-3 md:py-4 rounded-2xl glass text-slate-600 dark:text-slate-300 font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300 flex items-center justify-center gap-2">
                마음 캘린더
              </button>
            </div>
            
            <div className="mt-4 flex justify-between px-2">
              <button 
                onClick={() => setShowSponsorModal(true)}
                className="text-sm md:text-base font-medium flex items-center gap-1.5 text-indigo-500 md:gap-2"
              >
                <Sparkles className="w-4 h-4 md:w-5 md:h-5" /> 얼리버드 후원하기
              </button>
              <button 
                onClick={() => setShowStoreModal(true)}
                className="text-sm md:text-base font-medium flex items-center gap-1.5 text-amber-500 md:gap-2"
              >
                <div className="w-4 h-4 md:w-5 md:h-5 rounded-full bg-amber-400 flex items-center justify-center"><span className="text-[9px] md:text-[11px] text-white">C</span></div> 스토어
              </button>
            </div>
            <div className="mt-8 md:mt-10 text-center">
              <p className="text-[10px] md:text-xs text-slate-400 dark:text-slate-500">
                당신의 고민은 단말기에 암호화되어 안전하게 보관됩니다.<br/>
                <a href="#" className="underline hover:text-slate-500 dark:hover:text-slate-400 md:px-2 md:py-1">개인정보 처리방침</a> 및 <a href="#" className="underline hover:text-slate-500 dark:hover:text-slate-400 md:px-2 md:py-1">익명성 보장 방침</a>
              </p>
            </div>
          </div>
        </main>
      ) : view === 'community' ? (
        <CommunityTab
          onBack={() => setView('home')}
          lang={lang}
          myNickname={nickname}
          myAvatarId={avatarId}
        />
      ) : (
        <>
          {/* Chat Area */}
          <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto overflow-y-auto px-4 md:px-6 pb-24 scroll-smooth">
        
        {/* Light Orb Space */}
        <div className="sticky top-0 z-0 pt-4 pb-8 flex justify-center bg-transparent">
          <LightOrb emotion={orbEmotion} state={orbState} effect={activeEffect} />
        </div>

        <div className="relative z-10 flex flex-col gap-6 py-4">
          <AnimatePresence initial={false}>
            {messages.map((m, index) => {
              const isLatestAi = m.role === 'ai' && index === messages.length - 1;
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] md:max-w-[75%] px-5 py-3.5 rounded-2xl md:text-[15px] leading-relaxed shadow-sm ${
                      m.role === 'user'
                        ? 'bg-accent/10 dark:bg-accent/20 border border-accent/20 text-slate-800 dark:text-slate-100 rounded-br-sm'
                        : 'glass text-slate-700 dark:text-slate-200 rounded-bl-sm border-black/5 dark:border-white/5'
                    }`}
                  >
                    {isLatestAi && isTyping ? (
                      <TypewriterText 
                        text={m.text} 
                        speed={30} 
                        onComplete={() => {
                          setIsTyping(false);
                          setOrbState('idle');
                        }} 
                      />
                    ) : (
                      m.text
                    )}
                  </div>
                </motion.div>
              );
            })}
            
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="glass px-5 py-4 rounded-2xl rounded-bl-sm text-slate-500 dark:text-slate-400 flex flex-col gap-3">
                  <div className="flex gap-2 items-center">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
                      className="w-2 h-2 rounded-full bg-accent/60"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                      className="w-2 h-2 rounded-full bg-accent/60"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
                      className="w-2 h-2 rounded-full bg-accent/60"
                    />
                  </div>
                  <span className="text-xs">Ora가 감정을 헤아리고 있어요...</span>
                </div>
              </motion.div>
            )}
            {messages.length === 1 && !isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="flex flex-col gap-2 mt-2 w-full max-w-[85%] md:max-w-[75%]"
              >
                {(
                  personaDef.type === 'depression' ? [
                    "요즘 왜 이렇게 아무것도 하기 싫고 무기력한지 모르겠어.",
                    "특별한 일은 없는데, 그냥 마음이 허전하고 지쳐.",
                    "말하기 조금 힘든데... 그냥 내 얘기 들어줄래?"
                  ] : personaDef.type === 'stress' ? [
                    "머릿속이 너무 복잡해서 터질 것 같아.",
                    "할 일은 많은데 어디서부터 손대야 할지 모르겠어.",
                    "그냥 다 내려놓고 쉬고 싶어."
                  ] : personaDef.type === 'lonely' ? [
                    "주변에 사람은 많은데 혼자인 것 같아.",
                    "누군가 먼저 나한테 안부를 물어줬으면 좋겠어.",
                    "오늘따라 유난히 고독하게 느껴져."
                  ] : [
                    "오늘은 꽤 괜찮은 하루였어.",
                    "딱히 고민은 없지만, 그냥 대화하고 싶어서 왔어.",
                    "내일은 좀 더 좋은 일이 있을까?"
                  ]
                ).map((reply, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      handleSend(reply);
                    }}
                    className="text-left px-5 py-3.5 rounded-2xl glass hover:bg-black/5 dark:hover:bg-white/10 transition-colors border-black/5 dark:border-white/5 text-sm md:text-[15px] text-slate-700 dark:text-slate-300"
                  >
                    💬 {reply}
                  </button>
                ))}
              </motion.div>
            )}

          </AnimatePresence>
          <div ref={messagesEndRef} className="h-10" />
        </div>
      </main>

      {/* Input Area */}
      <footer className={`absolute bottom-0 w-full z-20 pb-6 pt-4 px-4 bg-gradient-to-t transition-colors duration-700 ${themeClasses.gradient}`}>
        <AnimatePresence>
          {(!isTyping && messages.length > 0) && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="w-full max-w-4xl mx-auto relative group"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-accent/0 via-accent/30 to-accent/0 rounded-3xl blur opacity-0 group-hover:opacity-100 transition duration-1000 dark:group-hover:opacity-50"></div>
              <div className="relative flex items-center glass rounded-3xl p-2 pl-6 pr-3 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={isPremium || coins > 0 ? "마음 속 이야기를 들려주세요..." : "코인이 부족합니다. 스토어에서 코인을 충전해주세요."}
                  disabled={(!isPremium && coins <= 0) || isLoading || isTyping}
                  className="flex-1 bg-transparent border-none outline-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 py-3 disabled:opacity-50"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading || isTyping}
                  className={`flex items-center justify-center p-3 rounded-2xl transition-all duration-300 ${
                    input.trim() && !isLoading && !isTyping
                      ? 'bg-accent/20 dark:bg-accent/30 text-accent glow-box hover:bg-accent hover:text-white'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <Send className="w-5 h-5 ml-0.5" />
                </button>
              </div>
              <p className="text-center mt-3 text-[11px] text-slate-500 dark:text-slate-400/70">
                당신의 고민은 단말기에 암호화되어 안전하게 보관됩니다. 
                <button className="underline ml-1 hover:text-slate-700 dark:hover:text-slate-300">개인정보 처리방침 및 익명성 보장 방침</button>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </footer>
      </>
      )}

      <AnimatePresence>
        {showSponsorModal && (
          <SponsorModal 
            onClose={() => setShowSponsorModal(false)}
            onSponsor={(tier, options) => {
              if (tier === 2 || tier === 3) setIsPremium(true);
              setShowSponsorModal(false);
              
              // Google Form URL Parameters
              const formUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSf3f0bOBGu3cPOSd-CdrhqZo8oQUlVWDc_6AM3NNSFxxGcTQQ/viewform?usp=publish-editor';
              
              window.open(formUrl, '_blank');
              alert(`티어 ${tier} 후원을 위한 구글 설문 폼으로 이동합니다.\n폼 작성을 통해 후원 인증 및 혜택을 등록해주세요.`);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showPremiumModal && (
          <PremiumModal 
            onClose={() => setShowPremiumModal(false)}
            onSubscribe={() => {
              setIsPremium(true);
              setShowPremiumModal(false);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showStoreModal && (
          <StoreModal 
            coins={coins}
            activeTheme={activeTheme}
            activeEffect={activeEffect}
            onClose={() => setShowStoreModal(false)}
            onWatchAd={() => {
              setCoins(prev => prev + 5);
            }}
            onSelectTheme={(theme) => setActiveTheme(theme)}
            onSelectEffect={(effect) => setActiveEffect(effect)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showSettingsModal && (
          <SettingsModal 
            onClose={() => setShowSettingsModal(false)}
            onLogout={() => {
              setShowSettingsModal(false);
              localStorage.removeItem('userProfile');
              localStorage.removeItem('personaDef');
              setMessages([]);
              setNickname('');
              setLang('ko');
              setView('login');
            }}
            lang={lang}
            setLang={setLang}
            isPremium={isPremium}
            nickname={nickname}
            onUpdateProfile={(newNick, newAvatarId) => {
              setNickname(newNick);
              localStorage.setItem('userProfile', JSON.stringify({ nickname: newNick, lang, avatar: newAvatarId }));
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

