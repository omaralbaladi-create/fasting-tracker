/**
 * LevelUpToast.tsx
 * Path: src/app/components/LevelUpToast.tsx
 */
import { useEffect } from 'react';
import { Trophy, Sparkles, X } from 'lucide-react';
import { haptics } from '../lib/haptics.ts';

interface LevelUpToastProps {
  level: number;
  rank: string;
  onClose: () => void;
}

export function LevelUpToast({ level, rank, onClose }: LevelUpToastProps) {
  useEffect(() => {
    // Provide physical feedback for the achievement
    haptics.success(); 
    
    // Auto-close after 5 seconds to let the moment sink in
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-12 left-6 right-6 z-[200] animate-in slide-in-from-top-10 fade-in duration-700">
      <div className="bg-gradient-to-r from-[#95D5B2] to-emerald-500 p-1 rounded-[32px] shadow-[0_20px_50px_rgba(149,213,178,0.3)]">
        <div className="bg-[#0A0E1A] rounded-[28px] p-6 flex items-center gap-4 relative">
          <button 
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-600 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
          
          <div className="h-16 w-16 bg-[#95D5B2] rounded-2xl flex items-center justify-center shadow-lg shadow-[#95D5B2]/20">
            <Trophy className="h-8 w-8 text-[#0A0E1A]" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3 w-3 text-[#95D5B2]" />
              <span className="text-[10px] font-black uppercase text-[#95D5B2] tracking-[0.2em]">Rank Ascended</span>
            </div>
            <h3 className="text-white text-xl font-black italic uppercase tracking-tighter">Level {level}</h3>
            <p className="text-gray-400 text-xs font-bold">{rank} Status Achieved</p>
          </div>
        </div>
      </div>
    </div>
  );
}
