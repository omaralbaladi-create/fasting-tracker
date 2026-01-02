
import { Check, Clock, X } from 'lucide-react';

export type FastingScheme = {
  id: string;
  name: string;
  fastingHours: number;
  eatingHours: number;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
};

export const fastingSchemes: FastingScheme[] = [
  {
    id: '12-12',
    name: '12:12',
    fastingHours: 12,
    eatingHours: 12,
    description: 'Perfect for beginners',
    difficulty: 'beginner',
  },
  {
    id: '14-10',
    name: '14:10',
    fastingHours: 14,
    eatingHours: 10,
    description: 'Gentle introduction',
    difficulty: 'beginner',
  },
  {
    id: '16-8',
    name: '16:8',
    fastingHours: 16,
    eatingHours: 8,
    description: 'Most popular method',
    difficulty: 'intermediate',
  },
  {
    id: '18-6',
    name: '18:6',
    fastingHours: 18,
    eatingHours: 6,
    description: 'Enhanced benefits',
    difficulty: 'intermediate',
  },
  {
    id: '20-4',
    name: '20:4',
    fastingHours: 20,
    eatingHours: 4,
    description: 'Warrior diet',
    difficulty: 'advanced',
  },
  {
    id: '23-1',
    name: '23:1',
    fastingHours: 23,
    eatingHours: 1,
    description: 'OMAD - One meal a day',
    difficulty: 'advanced',
  },
];

interface FastingSchemeSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  currentScheme: FastingScheme;
  onSelectScheme: (scheme: FastingScheme) => void;
}

export function FastingSchemeSelector({
  isOpen,
  onClose,
  currentScheme,
  onSelectScheme,
}: FastingSchemeSelectorProps) {
  if (!isOpen) return null;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'text-[#95D5B2]';
      case 'intermediate':
        return 'text-[#FFB347]';
      case 'advanced':
        return 'text-[#FF6B6B]';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md max-h-[85vh] rounded-t-3xl backdrop-blur-xl bg-[#1A1F2E]/95 border-t border-white/10 overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="sticky top-0 backdrop-blur-md bg-[#1A1F2E]/80 border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-white">Choose Fasting Schedule</h2>
            <p className="text-gray-400 text-sm mt-1">
              Select your preferred method
            </p>
          </div>
          <button
           type="button"
            onClick={onClose}
            className="p-2 rounded-full backdrop-blur-md bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
          >
            <X className="h-5 w-5 text-gray-300" />
          </button>
        </div>

        {/* Schemes List */}
        <div className="overflow-y-auto max-h-[calc(85vh-80px)] px-6 py-4">
          <div className="space-y-3">
            {fastingSchemes.map((scheme) => {
              const isSelected = scheme.id === currentScheme.id;
              return (
                <button
                 type="button"
                  key={scheme.id}
                  onClick={() => {
                    onSelectScheme(scheme);
                    onClose();
                  }}
                  className={`w-full p-4 rounded-2xl border transition-all backdrop-blur-md text-left ${
                    isSelected
                      ? 'border-[#2D6A4F] bg-[#2D6A4F]/10 shadow-[0_0_20px_rgba(45,106,79,0.3)]'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="mt-0.5">
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                            isSelected
                              ? 'border-[#95D5B2] bg-[#95D5B2] shadow-[0_0_10px_rgba(149,213,178,0.5)]'
                              : 'border-gray-500'
                          }`}
                        >
                          {isSelected && <Check className="h-4 w-4 text-[#0A0E1A]" />}
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white text-lg">{scheme.name}</span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full backdrop-blur-sm bg-white/10 border border-white/20 ${getDifficultyColor(
                              scheme.difficulty
                            )}`}
                          >
                            {scheme.difficulty}
                          </span>
                        </div>
                        <p className="text-gray-400 text-sm mb-2">
                          {scheme.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs">
                          <div className="flex items-center gap-1.5 text-[#95D5B2]">
                            <Clock className="h-3.5 w-3.5" />
                            <span>Fast: {scheme.fastingHours}h</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-400">
                            <Clock className="h-3.5 w-3.5" />
                            <span>Eat: {scheme.eatingHours}h</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Info Card */}
          <div className="mt-6 p-4 rounded-2xl backdrop-blur-md bg-[#FFB347]/10 border border-[#FFB347]/20">
            <p className="text-gray-300 text-sm">
              💡 <span className="text-[#FFB347]">Tip:</span> Start with an easier
              schedule and gradually work your way up as your body adapts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
