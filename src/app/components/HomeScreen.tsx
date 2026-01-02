/**
 * HomeScreen.tsx
 * Path: src/app/components/HomeScreen.tsx
 */
import { useState, useEffect } from 'react';
import { Play, Square, Timer, ChevronDown, PlusCircle, Lock, X, Star, Trophy, Zap } from 'lucide-react';
import { storage, type FastingSession, type FastingScheme } from '../lib/fastingStore.ts';
import { Button } from './ui/button.tsx';
import { LevelUpToast } from './LevelUpToast.tsx'; 
import { notifyFastComplete, requestNotificationPermission } from '../lib/notifications.ts';
import { type Screen } from '../App.tsx'; 
import { haptics } from '../lib/haptics.ts';

interface HomeScreenProps {
  onNavigate: (screen: Screen) => void;
}

const SCHEMES: FastingScheme[] = [
  { id: '1', name: '16:8', fastingHours: 16, eatingHours: 8, description: 'Intermittent Fasting', difficulty: 'beginner' },
  { id: '2', name: '18:6', fastingHours: 18, eatingHours: 6, description: 'Fat Loss Focus', difficulty: 'intermediate' },
  { id: '3', name: '20:4', fastingHours: 20, eatingHours: 4, description: 'Warrior Diet', difficulty: 'advanced' },
  { id: '4', name: 'OMAD', fastingHours: 23, eatingHours: 1, description: 'One Meal A Day', difficulty: 'advanced' },
  { id: '5', name: 'Circadian', fastingHours: 13, eatingHours: 11, description: 'Natural Rhythm', difficulty: 'beginner' }
];

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  const [session, setSession] = useState<FastingSession | null>(storage.getCurrentSession());
  const [elapsed, setElapsed] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState<FastingScheme>(SCHEMES[0]);
  
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState(1);
  const [customHours, setCustomHours] = useState(24);
  const [isPaused, setIsPaused] = useState(false);
  const [pauseTimeLeft, setPauseTimeLeft] = useState(1800); 

  const settings = storage.getSettings();
  const isPremium = settings.isPremium;
  const xpData = storage.getXPData(); 

  // 1. NOTIFICATION PERMISSION ON MOUNT
  useEffect(() => {
    const initNotifications = async () => {
      // Deno/PWA requirement: Use globalThis in the library call
      await requestNotificationPermission();
    };
    initNotifications();
  }, []);

  // 2. TIMER & PAUSE LOGIC
  useEffect(() => {
    let interval: number | undefined; 
    if (session && !session.endTime && !isPaused) {
      interval = setInterval(() => {
        const seconds = Math.floor((Date.now() - session.startTime) / 1000);
        const targetSeconds = session.targetHours * 3600;

        // Trigger notification exactly when target is met
        if (seconds === targetSeconds && settings.notificationsEnabled) {
          notifyFastComplete(session.targetHours);
          haptics.success();
        }
        
        setElapsed(seconds);
      }, 1000);
    } else if (isPaused && pauseTimeLeft > 0) {
      interval = setInterval(() => {
        setPauseTimeLeft((prev) => {
          if (prev <= 1) {
            setIsPaused(false); 
            return 1800;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [session, isPaused, pauseTimeLeft, settings.notificationsEnabled]);

  const startFast = (scheme: FastingScheme, hoursOverride?: number) => {
    haptics.medium();
    const hours = hoursOverride || scheme.fastingHours;
    const newSession: FastingSession = {
      id: Date.now().toString(),
      startTime: Date.now(),
      endTime: null,
      targetHours: hours,
      scheme: scheme,
      completed: false,
      duration: 0
    };
    storage.saveCurrentSession(newSession);
    setSession(newSession);
    setIsDropdownOpen(false);
    setShowCustomModal(false);
  };

  const resetAndGoHome = () => {
    setSession(null);
    setElapsed(0);
    setIsPaused(false);
    setPauseTimeLeft(1800);
    onNavigate('history');
  };

  const handleFinish = () => {
    if (!session) return;
    haptics.heavy();
    
    const oldLevel = storage.getXPData().level;
    const finalSecs = isPaused ? elapsed : Math.floor((Date.now() - session.startTime) / 1000);
    const isSuccessful = finalSecs >= (session.targetHours * 3600);
    
    const finished: FastingSession = { 
      ...session, 
      endTime: Date.now(), 
      duration: finalSecs, 
      completed: isSuccessful 
    };
    
    storage.addSession(finished);
    storage.saveCurrentSession(null);
    
    const updatedXP = storage.getXPData();
    
    if (isSuccessful) {
      if (updatedXP.level > oldLevel) {
        setNewLevel(updatedXP.level);
        setShowLevelUp(true);
        setTimeout(() => resetAndGoHome(), 1500);
      } else {
        setShowCelebration(true);
        setTimeout(() => { 
          setShowCelebration(false); 
          resetAndGoHome(); 
        }, 3000);
      }
    } else { 
      resetAndGoHome(); 
    }
  };

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full bg-[#0A0E1A] px-6 pb-24 overflow-y-auto no-scrollbar relative">
      
      {showLevelUp && (
        <LevelUpToast 
          level={newLevel} 
          rank={xpData.rank} 
          onClose={() => setShowLevelUp(false)} 
        />
      )}

      <div className="mt-4 mb-6 bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10 rounded-[32px] p-5">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-[#95D5B2] rounded-2xl flex items-center justify-center">
              <span className="text-[#0A0E1A] font-black text-xl">{xpData.level}</span>
            </div>
            <div>
              <h3 className="text-white font-black uppercase italic tracking-tight leading-none">Level {xpData.level}</h3>
              <p className="text-[#95D5B2] text-[10px] font-bold uppercase tracking-widest mt-1.5">{xpData.rank}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-gray-500 text-[8px] font-black uppercase tracking-widest">Total XP</p>
            <p className="text-white font-mono font-bold text-sm">{xpData.totalXP.toLocaleString()}</p>
          </div>
        </div>
        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
          <div className="h-full bg-gradient-to-r from-[#95D5B2] to-emerald-500" style={{ width: `${xpData.progressPercent}%` }} />
        </div>
      </div>

      {showCelebration && (
        <div className="absolute inset-0 z-[200] bg-[#95D5B2] flex flex-col items-center justify-center p-8 text-[#0A0E1A] animate-in fade-in duration-300">
          <Trophy className="h-24 w-24 mb-6 animate-bounce" />
          <h2 className="text-5xl font-black uppercase italic text-center leading-tight">Goal<br/>Reached!</h2>
        </div>
      )}

      {!session ? (
        <div className="w-full space-y-6">
          <div className="relative">
            <button type="button" onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full p-6 bg-white/5 border border-white/10 rounded-[32px] flex items-center justify-between text-white transition-all active:scale-[0.98]">
              <div className="flex items-center gap-4">
                <Timer className="h-6 w-6 text-[#95D5B2]" />
                <div className="text-left">
                  <div className="text-sm font-black uppercase tracking-tight">{selectedScheme.name}</div>
                  <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{selectedScheme.description}</div>
                </div>
              </div>
              <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            {isDropdownOpen && (
              <div className="absolute z-50 w-full mt-2 bg-[#161B2C] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
                {SCHEMES.map((s) => (
                  <button type="button" key={s.id} onClick={() => { setSelectedScheme(s); setIsDropdownOpen(false); }} className="w-full p-5 text-left hover:bg-white/5 flex justify-between border-b border-white/5 last:border-0 transition-colors">
                    <span className="text-white font-bold">{s.name}</span>
                    <span className="text-gray-500 text-[10px] uppercase font-black tracking-widest">{s.difficulty}</span>
                  </button>
                ))}
                <button type="button" onClick={() => isPremium ? setShowCustomModal(true) : onNavigate('settings')} className="w-full p-5 flex items-center justify-between bg-purple-500/10 hover:bg-purple-500/20 transition-colors">
                  <div className="flex items-center gap-2 text-purple-400">
                    <PlusCircle className="h-5 w-5" />
                    <span className="font-black uppercase text-sm tracking-tight">Custom Plan</span>
                  </div>
                  {!isPremium && <Lock className="h-4 w-4 text-purple-400/50" />}
                </button>
              </div>
            )}
          </div>
          <Button type="button" onClick={() => startFast(selectedScheme)} className="w-full py-10 bg-[#95D5B2] text-[#0A0E1A] rounded-[32px] font-black uppercase tracking-[0.2em] active:scale-95 transition-all shadow-xl shadow-[#95D5B2]/10">
            <Play className="h-6 w-6 mr-2 fill-current" /> Start Fasting
          </Button>
        </div>
      ) : (
        <div className="text-center space-y-8 py-4">
          <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
             <div className={`absolute inset-0 border-[14px] rounded-full transition-colors duration-1000 ${isPaused ? 'border-yellow-500/20' : 'border-white/5'}`} />
             <div className="z-10 flex flex-col items-center">
               {isPaused ? <Star className="h-8 w-8 text-yellow-500 mb-2 fill-current animate-pulse" /> : <Zap className="h-6 w-6 text-[#95D5B2] mb-2 animate-pulse" />}
               <div className="text-5xl font-black text-white font-mono tracking-tighter">{isPaused ? formatTime(pauseTimeLeft) : formatTime(elapsed)}</div>
             </div>
          </div>
          
          <div className="space-y-4">
            <div className="bg-white/5 p-6 rounded-[32px] border border-white/10">
               <h3 className="text-[#95D5B2] font-black text-[10px] uppercase tracking-[0.2em] mb-1.5">Active Protocol</h3>
               <div className="text-2xl font-black text-white italic uppercase tracking-tight">{session.scheme.name}</div>
            </div>
            {isPremium && !isPaused && (
              <button type="button" onClick={() => { haptics.light(); setIsPaused(true); }} className="w-full py-4 bg-yellow-500/10 text-yellow-500 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] flex items-center justify-center gap-2 active:scale-95 transition-all">
                <Star className="h-3 w-3 fill-current" /> Use Cheat Life (30m)
              </button>
            )}
            <Button type="button" onClick={handleFinish} className="w-full py-8 bg-red-500/10 text-red-500 border border-red-500/20 rounded-[32px] font-black uppercase tracking-[0.2em] active:scale-95 transition-all">
              <Square className="mr-3 h-5 w-5 fill-current" /> Finish Fast
            </Button>
          </div>
        </div>
      )}

      {showCustomModal && (
        <div className="absolute inset-0 z-[120] bg-[#0A0E1A]/95 backdrop-blur-sm flex items-center justify-center p-8 animate-in fade-in duration-300">
          <div className="bg-[#161B2C] border border-white/10 rounded-[48px] p-10 w-full max-w-sm text-center relative shadow-2xl">
            <button type="button" onClick={() => setShowCustomModal(false)} className="absolute top-8 right-8 text-gray-500 hover:text-white p-2 transition-colors"><X className="h-6 w-6" /></button>
            <h3 className="text-white font-black uppercase italic tracking-tighter text-xl">Set Duration</h3>
            <div className="py-10">
                <div className="text-7xl font-black text-[#95D5B2] mb-6 italic tracking-tighter">{customHours}h</div>
                <input type="range" min="1" max="168" value={customHours} onChange={(e) => setCustomHours(parseInt(e.target.value))} className="w-full h-2 bg-white/10 rounded-full appearance-none accent-[#95D5B2] cursor-pointer" />
            </div>
            <Button type="button" onClick={() => startFast({ id: 'custom', name: `Custom ${customHours}h`, fastingHours: customHours, eatingHours: 0, description: 'Personalized Plan', difficulty: 'advanced' }, customHours)} className="w-full py-6 bg-[#95D5B2] text-[#0A0E1A] rounded-3xl font-black uppercase tracking-widest">Confirm & Start</Button>
          </div>
        </div>
      )}
    </div>
  );
}