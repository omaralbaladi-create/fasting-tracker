import { useEffect, useState } from 'react';
import { Trophy, Star, Target, ChevronRight, ChevronLeft } from 'lucide-react';
import { storage, updateAchievements } from '../lib/fastingStore.ts';
import { Screen } from '../App.tsx'; // 1. Import the type from App.tsx

// 1. DEFINE THE INTERFACE: Required for App.tsx compatibility
interface AchievementsScreenProps {
  onNavigate: (screen: Screen) => void;
}

export function AchievementsScreen({ onNavigate }: AchievementsScreenProps) {
  const [achievements, setAchievements] = useState(storage.getAchievements());

  // 2. Refresh and calculate achievements whenever the screen loads
  useEffect(() => {
    const updated = updateAchievements();
    setAchievements(updated);
  }, []);

  return (
    <div className="flex flex-col h-full bg-[#0A0E1A] overflow-hidden animate-in fade-in duration-500">
      
      {/* STICKY HEADER */}
      <div className="p-6 flex items-center justify-between border-b border-white/5 bg-[#0A0E1A]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            type="button"
            onClick={() => onNavigate('home')} 
            className="p-2 bg-white/5 rounded-xl text-gray-400 active:scale-90 transition-transform"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-white text-2xl font-bold tracking-tight">Awards</h1>
            <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">Milestones</p>
          </div>
        </div>
        <div className="p-3 bg-[#95D5B2]/10 rounded-2xl border border-[#95D5B2]/20">
          <Trophy className="h-6 w-6 text-[#95D5B2]" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pt-6 pb-32 no-scrollbar">
        
        {/* ACHIEVEMENT LIST */}
        <div className="grid gap-4">
          {achievements.map((ach) => {
            const isUnlocked = ach.unlockedAt !== null;
            const progressPercent = Math.min((ach.progress / ach.target) * 100, 100);

            return (
              <div 
                key={ach.id}
                className={`p-6 rounded-[32px] border transition-all duration-500 ${
                  isUnlocked 
                  ? 'bg-[#95D5B2]/10 border-[#95D5B2]/20 shadow-[0_10px_40px_rgba(149,213,178,0.05)]' 
                  : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-4">
                    {/* ICON BOX */}
                    <div className={`h-14 w-14 rounded-2xl flex items-center justify-center text-2xl shadow-inner transition-all duration-700 ${
                      isUnlocked ? 'bg-[#95D5B2] text-[#0A0E1A] rotate-[360deg]' : 'bg-white/10 text-gray-700'
                    }`}>
                      {ach.icon}
                    </div>
                    
                    <div>
                      <h3 className={`font-bold ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>
                        {ach.name}
                      </h3>
                      <p className="text-gray-500 text-xs leading-tight mt-1 max-w-[180px]">
                        {ach.description}
                      </p>
                    </div>
                  </div>
                  
                  <ChevronRight className={`h-5 w-5 ${isUnlocked ? 'text-[#95D5B2]' : 'text-gray-800'}`} />
                </div>

                {/* PROGRESS TRACKER */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                    <div className="flex items-center gap-1.5">
                      <Target className={`h-3 w-3 ${isUnlocked ? 'text-[#95D5B2]' : 'text-gray-600'}`} />
                      <span className={isUnlocked ? 'text-[#95D5B2]' : 'text-gray-600'}>
                        {isUnlocked ? 'Unlocked' : 'Progress'}
                      </span>
                    </div>
                    <span className="text-white font-mono text-xs">{ach.progress} / {ach.target}</span>
                  </div>
                  
                  {/* PROGRESS BAR */}
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className={`h-full transition-all duration-1000 ease-out ${
                        isUnlocked ? 'bg-[#95D5B2]' : 'bg-blue-600/40'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* EMPTY STATE - Shown if no awards are earned yet */}
        {!achievements.some(a => a.unlockedAt) && (
          <div className="mt-12 p-10 text-center border-2 border-dashed border-white/5 rounded-[48px] bg-white/[0.01] animate-pulse">
            <Star className="h-12 w-12 text-gray-800 mx-auto mb-4" />
            <p className="text-gray-600 text-sm font-bold leading-relaxed uppercase tracking-tighter">
              The trophy cabinet is waiting.<br/>Complete your first fast to start!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}