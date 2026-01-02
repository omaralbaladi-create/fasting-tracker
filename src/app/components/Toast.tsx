import { useEffect } from 'react';
import { CheckCircle, Info, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'info';
  onClose: () => void;
}

export function Toast({ message, type = 'success', onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="bg-[#161B2C] border border-white/10 px-6 py-4 rounded-[24px] shadow-2xl flex items-center gap-3 min-w-[300px]">
        {type === 'success' ? (
          <CheckCircle className="text-[#95D5B2] h-5 w-5" />
        ) : (
          <Info className="text-blue-400 h-5 w-5" />
        )}
        <p className="text-white font-bold text-sm flex-1">{message}</p>
        <button 
          type="button"
          onClick={onClose} className="text-gray-500 hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}