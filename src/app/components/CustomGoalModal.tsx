import  { useState } from 'react';
import { X, Timer } from 'lucide-react';
import { Button } from './ui/button.tsx';

interface CustomGoalModalProps {
  onClose: () => void;
  onConfirm: (hours: number) => void;
}

export function CustomGoalModal({ onClose, onConfirm }: CustomGoalModalProps) {
  const [hours, setHours] = useState(20);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-6 bg-[#0A0E1A]/80 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-[#161B2C] border border-white/10 rounded-3xl p-8 shadow-2xl">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-[#95D5B2]" />
            <h2 className="text-white font-bold text-xl">Custom Goal</h2>
          </div>
          <button 
            type="button"
            onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Display Section */}
        <div className="text-center mb-8">
          <div className="text-6xl font-bold text-white mb-2">{hours}</div>
          <div className="text-[#95D5B2] font-medium tracking-wide uppercase text-sm">Target Hours</div>
        </div>

        {/* Slider Section */}
        <div className="px-2 mb-8">
          <input
            type="range"
            min="1"
            max="72"
            value={hours}
            onChange={(e) => setHours(parseInt(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#95D5B2]"
          />
          <div className="flex justify-between mt-2 text-[10px] text-gray-500 font-bold uppercase">
            <span>1h</span>
            <span>36h</span>
            <span>72h</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <Button 
            onClick={() => onConfirm(hours)}
            className="w-full bg-[#95D5B2] hover:bg-[#7dbf9d] text-[#0A0E1A] font-bold h-14 rounded-2xl transition-all shadow-lg"
          >
            Start Custom Fast
          </Button>
          <p className="text-center text-gray-500 text-[11px]">
            You can set a goal up to 72 hours.
          </p>
        </div>
      </div>
    </div>
  );
}