/**
 * App.tsx
 * Path: src/app/App.tsx
 */
import { useState, useEffect, ElementType } from 'react';
import { House, ChartBar, Calendar, Trophy, Settings, Star, X, CheckCircle2, Shield } from 'lucide-react';
import { HomeScreen } from './components/HomeScreen.tsx';
import { StatisticsScreen } from './components/StatisticsScreen.tsx';
import { HistoryScreen } from './components/HistoryScreen.tsx';
import { AchievementsScreen } from './components/AchievementsScreen.tsx';
import { SettingsScreen } from './components/SettingsScreen.tsx';
import ProfileScreen from './components/ProfileScreen.tsx';
import { AuthScreen } from './components/AuthScreen.tsx';
import { storage, type AuthUser } from './lib/fastingStore.ts';
import { haptics } from './lib/haptics.ts';

// 1. Define specific screen type for navigation
export type Screen = 'auth' | 'home' | 'stats' | 'history' | 'achievements' | 'settings' | 'onboarding' | 'profile';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [isNewUser, setIsNewUser] = useState<boolean | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [isPremium, setIsPremium] = useState(storage.getSettings().isPremium);
  const [user, setUser] = useState<AuthUser | null>(null);

  // STRIPE SUCCESS LISTENER
  useEffect(() => {
    const params = new URLSearchParams(globalThis.location.search);
    if (params.get('session') === 'success') {
      const currentSettings = storage.getSettings();
      storage.saveSettings({ ...currentSettings, isPremium: true });
      setIsPremium(true);
      haptics.success();
      
      globalThis.history.replaceState({}, document.title, "/");
      globalThis.alert("🎉 Welcome to Pro! All features are now unlocked.");
    }
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem('fasttrack_auth_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (_e) {
        localStorage.removeItem('fasttrack_auth_user');
      }
    }

    const profile = storage.getProfile();
    if (!profile || !profile.name) {
      setIsNewUser(true);
      setActiveScreen('onboarding');
    } else {
      setIsNewUser(false);
    }
  }, []);

  const handleAuthComplete = (userData: AuthUser) => {
    haptics.medium();
    setUser(userData);
    localStorage.setItem('fasttrack_auth_user', JSON.stringify(userData));
    setActiveScreen('home');
  };

  const handleLogout = () => {
    if (globalThis.confirm("Securely sign out?")) {
      haptics.light();
      localStorage.removeItem('fasttrack_auth_user');
      setUser(null);
      setActiveScreen('home');
    }
  };

  const handlePurchase = () => {
    haptics.medium();
    // Replace with your real Stripe Payment Link
    const STRIPE_PRO_LINK = "https://buy.stripe.com/your_actual_link_here"; 
    const checkoutUrl = `${STRIPE_PRO_LINK}?client_reference_id=${user?.id}`;
    globalThis.location.href = checkoutUrl;
  };

  const navigateTo = (screen: Screen) => {
    haptics.light();
    setActiveScreen(screen);
  };

  if (isNewUser === null) return null;

  if (!user && activeScreen !== 'onboarding') {
    return <AuthScreen onAuthComplete={handleAuthComplete} />;
  }

  const renderScreen = () => {
    switch (activeScreen) {
      case 'onboarding': 
        return <ProfileScreen onSaveComplete={() => { haptics.medium(); setIsNewUser(false); navigateTo('home'); }} />;
      case 'profile': 
        return <ProfileScreen onSaveComplete={() => { haptics.medium(); navigateTo('settings'); }} />;
      case 'home': 
        return <HomeScreen onNavigate={navigateTo} />;
      case 'stats': 
        return <StatisticsScreen onNavigate={navigateTo} />;
      case 'history': 
        return <HistoryScreen onNavigate={navigateTo} />;
      case 'achievements': 
        return <AchievementsScreen onNavigate={navigateTo} />;
      case 'settings': 
        return (
          <SettingsScreen 
            onUpgrade={() => { haptics.light(); setShowPaywall(true); }} 
            onEditProfile={() => navigateTo('profile')} 
            onLogout={handleLogout} 
          />
        );
      default: 
        return <HomeScreen onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="relative w-full h-screen max-w-md mx-auto bg-[#0A0E1A] flex flex-col text-slate-50 overflow-hidden font-sans pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      
      {activeScreen !== 'onboarding' && (
        <header className="px-6 pt-6 flex justify-between items-center z-10">
          <h1 className="text-xl font-black italic tracking-tighter uppercase text-white">FastTrack</h1>
          {isPremium && (
            <div className="bg-gradient-to-r from-purple-500 to-blue-600 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-lg">
              <Star className="h-3 w-3 fill-current text-white" />
              <span className="text-[10px] font-black uppercase text-white">Pro</span>
            </div>
          )}
        </header>
      )}

      <main className="flex-1 overflow-hidden relative">
        {renderScreen()}
      </main>

      {showPaywall && (
        <div className="absolute inset-0 z-[100] bg-[#0A0E1A]/95 flex items-center justify-center p-6 animate-in fade-in zoom-in duration-300">
          <div className="bg-white/5 border border-white/10 rounded-[40px] p-8 w-full relative overflow-hidden">
            <button 
              type="button" 
              onClick={() => { haptics.light(); setShowPaywall(false); }} 
              className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            <div className="text-center space-y-6">
              <div className="h-16 w-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-purple-500/20">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-black uppercase italic text-white">Unlock Pro</h2>
              <div className="space-y-3 text-left bg-white/5 p-4 rounded-2xl border border-white/5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase">
                  <CheckCircle2 className="h-4 w-4 text-[#95D5B2]" /> Custom Fasting Plans
                </div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase">
                  <CheckCircle2 className="h-4 w-4 text-[#95D5B2]" /> Advanced Weekly Analytics
                </div>
              </div>
              <button 
                type="button"
                onClick={handlePurchase}
                className="w-full py-4 bg-[#95D5B2] text-[#0A0E1A] rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-[#95D5B2]/20 active:scale-95 transition-all"
              >
                Upgrade Now
              </button>
            </div>
          </div>
        </div>
      )}

      {activeScreen !== 'onboarding' && (
        <nav className="flex items-center justify-around border-t border-white/5 bg-[#0A0E1A]/80 px-2 py-3 pb-8 backdrop-blur-md">
          <NavButton icon={House} label="Home" isActive={activeScreen === 'home'} onClick={() => navigateTo('home')} />
          <NavButton icon={ChartBar} label="Stats" isActive={activeScreen === 'stats'} onClick={() => navigateTo('stats')} />
          <NavButton icon={Calendar} label="History" isActive={activeScreen === 'history'} onClick={() => navigateTo('history')} />
          <NavButton icon={Trophy} label="Awards" isActive={activeScreen === 'achievements'} onClick={() => navigateTo('achievements')} />
          <NavButton icon={Settings} label="Settings" isActive={activeScreen === 'settings'} onClick={() => navigateTo('settings')} />
        </nav>
      )}
    </div>
  );
}

// --- HELPER COMPONENT (Fixes the "NavButton not found" error) ---

interface NavButtonProps {
  icon: ElementType; 
  label: string;
  isActive: boolean;
  onClick: () => void;
}

function NavButton({ icon: Icon, label, isActive, onClick }: NavButtonProps) {
  return (
    <button 
      type="button"
      onClick={onClick} 
      className={`flex flex-col items-center gap-1 px-3 py-2 transition-all ${
        isActive ? 'text-[#95D5B2] scale-110' : 'text-gray-500 hover:text-gray-300'
      }`}
    >
      <Icon className={`h-5 w-5 ${isActive ? 'fill-[#95D5B2]' : ''}`} />
      <span className="text-[9px] font-black uppercase tracking-tighter">{label}</span>
    </button>
  );
}