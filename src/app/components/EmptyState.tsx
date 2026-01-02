// Add this line
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, description, actionText, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center animate-in fade-in zoom-in duration-500">
      <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
        <Icon className="text-gray-600 h-10 w-10" />
      </div>
      <h3 className="text-white text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-500 text-sm max-w-[240px] leading-relaxed mb-8">
        {description}
      </p>
      {actionText && (
        <button 
          type="button"
          onClick={onAction}
          className="text-[#95D5B2] text-xs font-black uppercase tracking-widest bg-[#95D5B2]/10 px-6 py-3 rounded-full border border-[#95D5B2]/20 active:scale-95 transition-all"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}