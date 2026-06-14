import { motion, AnimatePresence } from 'motion/react';
import { X, User, Palette, Mic, Volume2, Globe, Shield, Wrench, LogOut, Trash2, ArrowLeft, Send, CheckCircle2, AlertTriangle, Check } from 'lucide-react';
import { useState, useEffect } from 'react';

interface SettingsModalProps {
  onClose: () => void;
  nickname: string;
  lang: string;
  setLang: (lang: string) => void;
  isPremium?: boolean;
  onLogout: () => void;
  onUpdateProfile: (nickname: string, avatarId: number) => void;
}

export function SettingsModal({ onClose, nickname, lang, setLang, isPremium, onLogout, onUpdateProfile }: SettingsModalProps) {
  const [activeView, setActiveView] = useState('main');
  
  // Settings States
  const [localNickname, setLocalNickname] = useState(nickname);
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [themeMode, setThemeMode] = useState('system'); 
  const [fontFamily, setFontFamily] = useState('pretendard');
  const [particleDensity, setParticleDensity] = useState(50);
  const [voiceTone, setVoiceTone] = useState('neutral');
  const [bgmEnabled, setBgmEnabled] = useState(true);
  const [bgmVolume, setBgmVolume] = useState(50);
  const [reportText, setReportText] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [withdrawReason, setWithdrawReason] = useState<string>('');
  const [withdrawAgreed, setWithdrawAgreed] = useState(false);

  useEffect(() => {
    const s = localStorage.getItem('appSettings');
    if (s) {
      try {
        const parsed = JSON.parse(s);
        if (parsed.themeMode) setThemeMode(parsed.themeMode);
        if (parsed.fontFamily) setFontFamily(parsed.fontFamily);
        if (parsed.particleDensity !== undefined) setParticleDensity(parsed.particleDensity);
        if (parsed.voiceTone) setVoiceTone(parsed.voiceTone);
        if (parsed.bgmEnabled !== undefined) setBgmEnabled(parsed.bgmEnabled);
        if (parsed.bgmVolume !== undefined) setBgmVolume(parsed.bgmVolume);
      } catch (e) {}
    }
    const prof = localStorage.getItem('userProfile');
    if (prof) {
      try {
        const p = JSON.parse(prof);
        if (p.avatar !== undefined) setSelectedAvatar(p.avatar);
      } catch (e) {}
    }
  }, []);

  const saveSettings = (updates: any) => {
    const s = localStorage.getItem('appSettings');
    const existing = s ? JSON.parse(s) : {};
    const merged = { ...existing, ...updates };
    localStorage.setItem('appSettings', JSON.stringify(merged));
  };

  const handleProfileSave = () => {
    onUpdateProfile(localNickname, selectedAvatar);
    setActiveView('main');
  };

  const handleWithdraw = () => {
    onLogout(); // For demo, just log out & clear
  };

  const submitReport = () => {
    if (!reportText.trim()) return;
    setReportSent(true);
    // In actual app, push to Firebase Firestore here.
    setTimeout(() => {
      setReportSent(false);
      setReportText('');
      setActiveView('main');
    }, 2000);
  };

  const translations: Record<string, any> = {
    ko: {
      title: '마음 스테이션 제어 (Settings)',
      profileInfo: '랜덤 닉네임 / 이메일 계정 정보',
      sectionVisual: '공간 제어 (Visual & Audio)',
      bgSetting: '배경 설정 (라이트/다크/입자 흐름)',
      voiceSetting: '음성 설정 (AI 구체의 목소리 톤)',
      soundSetting: '소리 설정 (음악 및 볼륨 조절)',
      sectionSecurity: '보안 및 개인정보',
      profileEdit: '프로필 수정 (익명 이미지, 닉네임)',
      langSetting: '언어 설정 (한국어/Eng/日本語)',
      sectionSupport: '지원 및 관리',
      reportBug: '오류 신고 및 피드백 전송',
      logout: '로그아웃 (안전하게 스테이션 나가기)',
      withdraw: '서비스 탈퇴 (모든 데이터 파기)',
      back: '뒤로',
      save: '저장하기',
      profileTitle: '프로필 수정',
      nicknameInput: '익명 닉네임',
      avatarSelect: '빛의 구체 아이콘 선택',
      bgTitle: '배경 설정',
      modeLight: '라이트 모드',
      modeDark: '다크 모드',
      modeSystem: '시스템 기본값 (기기 설정)',
      particleDensity: '별가루 입자 밀도',
      voiceTitle: '음성 설정',
      voiceRational: '차분하고 이성적인 목소리',
      voiceWarm: '따뜻하고 부드러운 목소리',
      voiceNeutral: '신비로운 중성적 목소리',
      soundTitle: '소리 설정',
      bgmToggle: '배경 명상 음악 (Lo-Fi 앰비언트)',
      volumeContent: '배경음 볼륨',
      reportTitle: '오류 신고',
      reportPlaceholder: '오류 현상이나 개선 의견을 자유롭게 적어주세요...\n(최소 10자 이상입력)',
      reportSubmit: '의견 전송',
      reportSuccess: '소중한 의견이 스테이션에 전송되었습니다.',
      langTitle: '언어 설정',
      pwEditTitle: '가입 정책 변경 (읽기 전용)',
      withdrawTitle: '서비스 탈퇴',
      withdrawWarning: '당신의 모든 감정 기록과 대화 데이터가 복구 불가능하게 영구 파기됩니다. 스테이션에서의 기억을 모두 지우시겠습니까?',
      withdrawReasonTitle: '떠나시는 이유를 알려주세요',
      withdrawReasons: [
        '기대했던 기능이 부족함',
        '사용 빈도가 낮음',
        '사용법이 어려움',
        '기타 사유'
      ],
      withdrawConsent: '위 주의사항을 확인하였으며, 데이터 삭제에 동의합니다.',
      withdrawConfirm: '모든 데이터 파기 및 탈퇴',
      logoutWarning: '대화 기록을 안전하게 암호화하고 스테이션을 나갑니다. 계속하시겠습니까?'
    },
    en: {
      title: 'Mind Station Settings',
      profileInfo: 'Random Nickname / Account Info',
      sectionVisual: 'Space Control (Visual & Audio)',
      bgSetting: 'Background Setup (Light/Dark/Particles)',
      voiceSetting: 'Voice Setup (AI Orb Tone)',
      soundSetting: 'Sound Setup (Music & Volume)',
      sectionSecurity: 'Security & Privacy',
      profileEdit: 'Edit Profile (Nickname, Avatar)',
      langSetting: 'Language Setting',
      sectionSupport: 'Support & Management',
      reportBug: 'Report a Bug / Feedback',
      logout: 'Log Out (Safely Leave Station)',
      withdraw: 'Withdraw Account (Destroy All Data)',
      back: 'Back',
      save: 'Save',
      profileTitle: 'Edit Profile',
      nicknameInput: 'Anonymous Nickname',
      avatarSelect: 'Select Orb Avatar',
      bgTitle: 'Background Setup',
      modeLight: 'Light Mode',
      modeDark: 'Dark Mode',
      modeSystem: 'System Default',
      particleDensity: 'Stardust Density',
      voiceTitle: 'Voice Setup',
      voiceRational: 'Calm & Rational Tone',
      voiceWarm: 'Warm & Soft Tone',
      voiceNeutral: 'Mysterious & Neutral Tone',
      soundTitle: 'Sound Setup',
      bgmToggle: 'Ambient Meditation BGM',
      volumeContent: 'Background Volume',
      reportTitle: 'Report Bug',
      reportPlaceholder: 'Please describe the issue or feedback you have...',
      reportSubmit: 'Submit Feedback',
      reportSuccess: 'Feedback sent successfully. Thank you.',
      langTitle: 'Language Setting',
      withdrawTitle: 'Withdraw Account',
      withdrawWarning: 'All your emotional records and chat data will be permanently and irreversibly destroyed. Are you absolutely sure?',
      withdrawReasonTitle: 'Please tell us why you are leaving',
      withdrawReasons: [
        'Lacks expected features',
        'I do not use it often',
        'Difficult to use',
        'Other reasons'
      ],
      withdrawConsent: 'I have read the warning and agree to delete my data.',
      withdrawConfirm: 'Destroy All Data & Withdraw',
      logoutWarning: 'We will securely encrypt your chat logs and exit the station. Continue?'
    },
    ja: {
      title: 'マインドステーション設定',
      profileInfo: 'ランダムニックネーム / アカウント情報',
      sectionVisual: '空間制御 (Visual & Audio)',
      bgSetting: '背景設定 (テーマ/パーティクル)',
      voiceSetting: '音声設定 (AIオーブのトーン)',
      soundSetting: 'サウンド設定 (BGM/音量)',
      sectionSecurity: 'セキュリティ・プライバシー',
      profileEdit: 'プロファイル編集 (名前、アバター)',
      langSetting: '言語設定 (Language)',
      sectionSupport: 'サポートと管理',
      reportBug: 'バグ報告 / フィードバック',
      logout: 'ログアウト (安全にステーションを出る)',
      withdraw: '退会 (すべての記憶を破棄)',
      back: '戻る',
      save: '保存',
      profileTitle: 'プロファイル編集',
      nicknameInput: '匿名ニックネーム',
      avatarSelect: 'オーブアバター選択',
      bgTitle: '背景設定',
      modeLight: 'ライトモード',
      modeDark: 'ダークモード',
      modeSystem: 'システムデフォルト',
      particleDensity: '星屑の密度',
      voiceTitle: '音声設定',
      voiceRational: '冷静で理性的な声',
      voiceWarm: '温かく柔らかい声',
      voiceNeutral: '神秘的で中性的な声',
      soundTitle: 'サウンド設定',
      bgmToggle: 'アンビエント瞑想BGM',
      volumeContent: '背景音量',
      reportTitle: 'バグ報告',
      reportPlaceholder: '不具合やフィードバックを記入してください...',
      reportSubmit: '送信',
      reportSuccess: '送信されました。ありがとうございます。',
      langTitle: '言語設定',
      withdrawTitle: '退会',
      withdrawWarning: 'あなたのすべての感情記録と会話データは復元不可能に永久破棄されます。本当によろしいですか？',
      withdrawReasonTitle: '退会の理由を教えてください',
      withdrawReasons: [
        '期待していた機能がない',
        'あまり使わない',
        '使い方が難しい',
        'その他の理由'
      ],
      withdrawConsent: '上記の注意事項を確認し、データの削除に同意します。',
      withdrawConfirm: 'すべてのデータを破棄して退会',
      logoutWarning: '会話記録を安全に暗号化してステーションを出ます。よろしいですか？'
    }
  };

  const t = translations[lang] || translations.en;

  const MenuItem = ({ icon: Icon, text, onClick, active }: { icon: any, text: string, onClick?: () => void, active?: boolean }) => (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 py-3 px-3 text-left rounded-xl transition-colors group ${active ? 'bg-indigo-500/10 dark:bg-indigo-500/20' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
    >
      <div className={`w-8 h-8 flex justify-center items-center rounded-lg transition-colors ${active ? 'bg-indigo-50 dark:bg-indigo-500/30 text-indigo-600 dark:text-indigo-300' : 'bg-black/5 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'}`}>
        <Icon size={16} />
      </div>
      <span className="text-sm flex-1 font-medium text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-slate-100 transition-colors">{text}</span>
      <ArrowLeft size={16} className="text-slate-400 dark:text-slate-600 rotate-180 opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  );

  const getTitleForView = () => {
    switch(activeView) {
      case 'profile': return t.profileTitle;
      case 'bg': return t.bgTitle;
      case 'voice': return t.voiceTitle;
      case 'sound': return t.soundTitle;
      case 'report': return t.reportTitle;
      case 'withdraw': return t.withdrawTitle;
      case 'lang': return t.langTitle;
      default: return t.title;
    }
  };

  const renderMain = () => (
    <div className="space-y-6 pb-4">
      {/* Profile Info */}
      <div 
        onClick={() => setActiveView('profile')}
        className="flex items-center gap-4 p-4 rounded-2xl bg-black/5 border border-black/5 dark:bg-white/5 dark:border-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer group"
      >
        <div className="w-14 h-14 rounded-full bg-indigo-50 dark:bg-indigo-500/20 flex flex-col items-center justify-center text-indigo-600 dark:text-indigo-300 relative overflow-hidden">
           <div className={`absolute inset-0 bg-gradient-to-tr ${selectedAvatar === 0 ? 'from-blue-500/50 to-indigo-500/50' : selectedAvatar === 1 ? 'from-rose-500/50 to-orange-500/50' : 'from-emerald-500/50 to-teal-500/50'} blur-md`} />
           <User size={24} className="relative z-10 text-white shadow-sm" />
        </div>
        <div className="flex-1">
          <p className="font-bold text-slate-800 dark:text-slate-200 text-lg">{nickname}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t.profileInfo}</p>
        </div>
        <div className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-white transition-colors">
          <ArrowLeft size={16} className="rotate-180" />
        </div>
      </div>

      <section className="space-y-1">
        <h3 className="text-[10px] font-bold text-indigo-300/70 uppercase tracking-widest pl-3 mb-2 flex items-center gap-2">
          {t.sectionVisual}
        </h3>
        <MenuItem icon={Palette} text={t.bgSetting} onClick={() => setActiveView('bg')} />
        <MenuItem icon={Mic} text={t.voiceSetting} onClick={() => setActiveView('voice')} />
        <MenuItem icon={Volume2} text={t.soundSetting} onClick={() => setActiveView('sound')} />
      </section>

      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent w-full my-4" />

      <section className="space-y-1">
        <h3 className="text-[10px] font-bold text-amber-300/70 uppercase tracking-widest pl-3 mb-2 flex items-center gap-2">
          {t.sectionSecurity}
        </h3>
        <MenuItem icon={Globe} text={t.langSetting} onClick={() => setActiveView('lang')} />
        <MenuItem icon={Shield} text={lang === 'ko' ? '비밀번호 수정 (소셜 연동 정책)' : (lang === 'ja' ? 'パスワード変更 (ソーシャル連携)' : 'Password Change (Social Linking)')} active={false} onClick={() => {}} />
      </section>

      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent w-full my-4" />

      <section className="space-y-1">
        <h3 className="text-[10px] font-bold text-pink-300/70 uppercase tracking-widest pl-3 mb-2 flex items-center gap-2">
          {t.sectionSupport}
        </h3>
        <MenuItem icon={Wrench} text={t.reportBug} onClick={() => setActiveView('report')} />
        <MenuItem icon={LogOut} text={t.logout} onClick={() => {
           if (window.confirm(t.logoutWarning)) {
              onLogout();
           }
        }} />
        <MenuItem icon={Trash2} text={t.withdraw} onClick={() => setActiveView('withdraw')} />
      </section>
    </div>
  );

  const renderProfile = () => (
    <div className="space-y-6 flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-300 pb-4">
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">{t.nicknameInput}</label>
        <input 
          type="text" 
          value={localNickname}
          onChange={(e) => setLocalNickname(e.target.value)}
          className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500/50 transition-colors"
        />
      </div>

      <div className="space-y-4 pt-2">
        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">{t.avatarSelect}</label>
        <div className="flex gap-4 p-2 justify-center">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              onClick={() => setSelectedAvatar(idx)}
              className={`w-16 h-16 rounded-full border-2 transition-all relative overflow-hidden flex items-center justify-center ${selectedAvatar === idx ? 'border-indigo-400 scale-110 shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'border-black/5 dark:border-white/5 hover:border-black/20 dark:hover:border-white/20 hover:scale-105'}`}
            >
              <div className={`absolute inset-0 bg-gradient-to-tr ${idx === 0 ? 'from-blue-500/80 to-indigo-500/80' : idx === 1 ? 'from-rose-500/80 to-orange-500/80' : 'from-emerald-500/80 to-teal-500/80'} blur-md`} />
            </button>
          ))}
        </div>
      </div>

      <div className="pt-8">
        <button 
          onClick={handleProfileSave}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3.5 rounded-xl transition-colors shadow-lg shadow-indigo-500/20"
        >
          {t.save}
        </button>
      </div>
    </div>
  );

  const renderBg = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300 pb-4">
      <div className="space-y-3">
        {[
          { id: 'light', label: t.modeLight },
          { id: 'dark', label: t.modeDark },
          { id: 'system', label: t.modeSystem }
        ].map(mode => (
          <button
            key={mode.id}
            onClick={() => {
               setThemeMode(mode.id);
               saveSettings({ themeMode: mode.id });
               if (mode.id === 'light') document.documentElement.classList.remove('dark');
               else if (mode.id === 'dark') document.documentElement.classList.add('dark');
               else {
                 if (window.matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark');
                 else document.documentElement.classList.remove('dark');
               }
            }}
            className="w-full flex items-center justify-between p-4 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors border border-black/10 dark:border-white/5"
          >
            <span className="text-slate-700 dark:text-slate-300 font-medium">{mode.label}</span>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${themeMode === mode.id ? 'border-indigo-400' : 'border-slate-500'}`}>
               {themeMode === mode.id && <div className="w-2.5 h-2.5 rounded-full bg-indigo-400" />}
            </div>
          </button>
        ))}
      </div>

      <div className="space-y-4 pt-4 border-t border-black/10 dark:border-white/5">
        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">글꼴 (Font)</label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'pretendard', label: '프리텐다드 (기본)', className: 'font-sans' },
            { id: 'myeongjo', label: '나눔명조', className: 'font-serif' },
            { id: 'gowun', label: '고운돋움', className: 'font-sans' },
            { id: 'jua', label: '주아', className: 'font-sans' },
          ].map(font => (
            <button
              key={font.id}
              onClick={() => {
                setFontFamily(font.id);
                saveSettings({ fontFamily: font.id });
                // Default to Pretendard; only override once the user picks a font here.
                let value = 'var(--font-pretendard)';
                if (font.id === 'myeongjo') value = 'var(--font-myeongjo)';
                else if (font.id === 'gowun') value = 'var(--font-gowun)';
                else if (font.id === 'jua') value = 'var(--font-jua)';
                document.documentElement.style.setProperty('--app-font', value);
              }}
              className={`p-3 rounded-xl border text-sm text-center transition-colors ${fontFamily === font.id ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-600 dark:text-indigo-300 font-bold' : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/5 text-slate-700 dark:text-slate-300 hover:bg-black/10 dark:hover:bg-white/10'}`}
              style={{ fontFamily: `var(--font-${font.id})` }}
            >
              {font.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-black/10 dark:border-white/5">
        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">{t.particleDensity}</label>
        <div className="px-2 pt-2 flex items-center gap-4">
          <span className="text-xs text-slate-500">Low</span>
          <input 
            type="range" 
            min="0" max="100" 
            value={particleDensity}
            onChange={(e) => {
              setParticleDensity(parseInt(e.target.value));
              saveSettings({ particleDensity: parseInt(e.target.value) });
            }}
            className="w-full accent-indigo-500 bg-black/10 dark:bg-white/10 rounded-full h-1"
          />
          <span className="text-xs text-slate-500">High</span>
        </div>
      </div>
    </div>
  );

  const renderVoice = () => (
    <div className="space-y-3 animate-in fade-in slide-in-from-right-4 duration-300 pb-4">
      {[
        { id: 'rational', label: t.voiceRational },
        { id: 'warm', label: t.voiceWarm },
        { id: 'neutral', label: t.voiceNeutral }
      ].map(voice => (
        <button
          key={voice.id}
          onClick={() => {
             setVoiceTone(voice.id);
             saveSettings({ voiceTone: voice.id });
          }}
          className={`w-full flex items-center justify-between p-4 rounded-xl border transition-colors ${voiceTone === voice.id ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/5 hover:bg-black/10 dark:hover:bg-white/10'}`}
        >
          <span className={`font-medium ${voiceTone === voice.id ? 'text-indigo-600 dark:text-indigo-200' : 'text-slate-700 dark:text-slate-300'}`}>{voice.label}</span>
          {voiceTone === voice.id && <Check size={18} className="text-indigo-600 dark:text-indigo-400" />}
        </button>
      ))}
    </div>
  );

  const renderSound = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300 pb-4">
      <div className="flex items-center justify-between p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/5 group hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
        <span className="text-slate-700 dark:text-slate-300 font-medium">{t.bgmToggle}</span>
        <button 
          onClick={() => {
             const v = !bgmEnabled;
             setBgmEnabled(v);
             saveSettings({ bgmEnabled: v });
          }}
          className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-1 ${bgmEnabled ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'}`}
        >
           <motion.div 
             animate={{ x: bgmEnabled ? 24 : 0 }} 
             className="w-4 h-4 bg-white rounded-full shadow-sm"
           />
        </button>
      </div>

      <div className="space-y-4 pt-4 border-t border-black/10 dark:border-white/5">
        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">{t.volumeContent}</label>
        <div className="px-2 pt-2 flex items-center gap-4">
          <Volume2 size={18} className={bgmEnabled ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500"} />
          <input 
            type="range" 
            min="0" max="100" 
            value={bgmVolume}
            disabled={!bgmEnabled}
            onChange={(e) => {
              setBgmVolume(parseInt(e.target.value));
              saveSettings({ bgmVolume: parseInt(e.target.value) });
            }}
            className="w-full accent-indigo-500 bg-black/10 dark:bg-white/10 rounded-full h-1 disabled:opacity-50"
          />
        </div>
      </div>
    </div>
  );

  const renderReport = () => (
    <div className="space-y-4 flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-300 pb-4">
      <textarea
        className="flex-1 min-h-[160px] bg-black/5 border border-black/10 dark:bg-white/5 dark:border-white/10 rounded-2xl p-4 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500/50 transition-colors resize-none placeholder:text-slate-500 dark:placeholder:text-slate-600"
        placeholder={t.reportPlaceholder}
        value={reportText}
        onChange={(e) => setReportText(e.target.value)}
      />
      
      {reportSent ? (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} className="flex justify-center flex-col items-center gap-3 py-6 text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-xl">
           <CheckCircle2 size={24} />
           <span className="text-sm font-medium">{t.reportSuccess}</span>
        </motion.div>
      ) : (
        <button 
          onClick={submitReport}
          disabled={!reportText.trim() || reportText.length < 5}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 disabled:bg-slate-700 disabled:text-slate-400 hover:bg-indigo-500 text-white font-medium py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20 disabled:shadow-none"
        >
          <Send size={18} className={!reportText.trim() || reportText.length < 5 ? "opacity-50" : ""} />
          {t.reportSubmit}
        </button>
      )}
    </div>
  );

  const renderWithdraw = () => (
    <div className="space-y-6 flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-300 pb-4 overflow-y-auto custom-scrollbar pr-2">
      <div className="flex-none flex flex-col items-center justify-center text-center space-y-4 py-5 bg-rose-500/5 border border-rose-500/10 rounded-2xl">
        <div className="w-12 h-12 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 border border-rose-500/30">
           <AlertTriangle size={24} />
        </div>
        <p className="text-[12px] text-rose-600 dark:text-rose-200 font-medium leading-relaxed max-w-[260px]">
          {t.withdrawWarning}
        </p>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold text-slate-500">{t.withdrawReasonTitle}</p>
        <div className="space-y-2">
          {t.withdrawReasons?.map((reason: string, idx: number) => (
            <button
              key={idx}
              onClick={() => setWithdrawReason(reason)}
              className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors ${withdrawReason === reason ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300' : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10'}`}
            >
              {reason}
            </button>
          ))}
        </div>
      </div>

      <button 
        onClick={() => setWithdrawAgreed(!withdrawAgreed)}
        className="flex items-center gap-3 text-left w-full group"
      >
        <div className={`flex-none w-5 h-5 rounded border flex items-center justify-center transition-colors ${withdrawAgreed ? 'bg-rose-500 border-rose-500 text-white' : 'border-slate-300 dark:border-slate-600 group-hover:border-slate-400 dark:group-hover:border-slate-500'}`}>
          {withdrawAgreed && <Check size={14} />}
        </div>
        <span className={`text-xs ${withdrawAgreed ? 'text-slate-700 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400'}`}>
          {t.withdrawConsent}
        </span>
      </button>

      <div className="mt-auto pt-4">
        <button 
          onClick={handleWithdraw}
          disabled={!withdrawReason || !withdrawAgreed}
          className="w-full flex items-center justify-center gap-2 bg-rose-600 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 hover:bg-rose-500 text-white font-medium py-3.5 rounded-xl transition-all shadow-lg shadow-rose-500/20 disabled:shadow-none"
        >
          {t.withdrawConfirm}
        </button>
      </div>
    </div>
  );

  const renderLang = () => (
    <div className="space-y-3 animate-in fade-in slide-in-from-right-4 duration-300 pb-4">
      {[
        { id: 'ko', label: '한국어 (Korean)' },
        { id: 'en', label: 'English' },
        { id: 'ja', label: '日本語 (Japanese)' }
      ].map(opt => (
        <button
          key={opt.id}
          onClick={() => {
             setLang(opt.id);
             const prof = localStorage.getItem('userProfile');
             if (prof) {
               try {
                 const p = JSON.parse(prof);
                 localStorage.setItem('userProfile', JSON.stringify({ ...p, lang: opt.id }));
               } catch(e) {}
             }
          }}
          className={`w-full flex items-center justify-between p-4 rounded-xl border transition-colors ${lang === opt.id ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
        >
          <span className={`font-medium ${lang === opt.id ? 'text-indigo-200' : 'text-slate-300'}`}>{opt.label}</span>
          {lang === opt.id && <Check size={18} className="text-indigo-400" />}
        </button>
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-white/60 dark:bg-[#0A0D14]/80 backdrop-blur-xl"
        onClick={onClose}
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative w-full max-w-[360px] md:max-w-[420px] glass border border-black/5 dark:border-white/10 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.1)] dark:shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col max-h-[85vh] bg-white/80 dark:bg-slate-900/60"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/5 dark:border-white/5 bg-black/5 dark:bg-white/[0.02]">
          {activeView === 'main' ? (
             <h2 className="text-[15px] font-bold text-slate-800 dark:text-slate-200 tracking-wide">{t.title}</h2>
          ) : (
             <div className="flex items-center gap-2">
               <button onClick={() => setActiveView('main')} className="p-1.5 -ml-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">
                  <ArrowLeft size={18} />
               </button>
               <h2 className="text-[14px] font-bold text-slate-800 dark:text-slate-200 tracking-wide pt-0.5">{getTitleForView()}</h2>
             </div>
          )}
          
          <button 
            onClick={onClose}
            className="p-1.5 -mr-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto px-4 py-5 flex-1 custom-scrollbar min-h-[380px]">
             {activeView === 'main' && renderMain()}
             {activeView === 'profile' && renderProfile()}
             {activeView === 'bg' && renderBg()}
             {activeView === 'voice' && renderVoice()}
             {activeView === 'sound' && renderSound()}
             {activeView === 'report' && renderReport()}
             {activeView === 'withdraw' && renderWithdraw()}
             {activeView === 'lang' && renderLang()}
        </div>
      </motion.div>
    </div>
  );
}
