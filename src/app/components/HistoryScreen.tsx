import { useState } from 'react';
import { ChevronLeft, Trash2, Calendar, Clock, CheckCircle2, XCircle, Plus, X } from 'lucide-react';
// IMPORT the central type definition from your store
import { storage, type FastingSession } from '../lib/fastingStore.ts'; 
import { Button } from './ui/button.tsx';
import { type Screen } from '../App.tsx';

// REMOVED: local 'interface FastingSession' to avoid type mismatch conflicts

interface HistoryScreenProps {
  onNavigate: (screen: Screen) => void;
}

export function HistoryScreen({ onNavigate }: HistoryScreenProps) {
  // Use the imported FastingSession interface here
  const [sessions, setSessions] = useState<FastingSession[]>(storage.getSessions());
  const [showManualLog, setShowManualLog] = useState(false);
  const [manualHours, setManualHours] = useState(16);
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);

  const handleManualSave = () => {
    const startTime = new Date(manualDate).getTime();
    
    // Explicitly typed as the central FastingSession interface
    const newSession: FastingSession = {
      id: Date.now().toString(),
      startTime: startTime,
      // number is perfectly assignable to number | null
      endTime: startTime + (manualHours * 3600000),
      targetHours: manualHours,
      scheme: { 
        id: 'manual', 
        name: 'Manual Entry', 
        fastingHours: manualHours, 
        eatingHours: 24 - manualHours, 
        description: '', 
        difficulty: 'beginner'
      },
      completed: true,
      duration: manualHours * 3600
    };

    storage.addSession(newSession);
    setSessions(storage.getSessions());
    setShowManualLog(false);
  };

  const handleDelete = (id: string) => {
    storage.deleteSession(id);
    setSessions(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="flex flex-col h-full bg-[#0A0E1A] overflow-hidden animate-in slide-in-from-right duration-500">
      {/* Header */}
      <div className="p-6 flex items-center justify-between border-b border-white/5 bg-[#0A0E1A]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            type="button" 
            onClick={() => onNavigate('home')} 
            className="p-2 bg-white/5 rounded-xl text-gray-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <h2 className="text-2xl font-black italic uppercase tracking-tighter text-white">Logbook</h2>
        </div>
        <button 
          type="button"
          onClick={() => setShowManualLog(true)}
          className="p-3 bg-[#95D5B2] rounded-2xl text-[#0A0E1A] shadow-[0_0_15px_rgba(149,213,178,0.3)] active:scale-90 transition-all"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {/* Manual Log Modal */}
 {/* Manual Log Modal */}
{showManualLog && (
  <div className="absolute inset-0 z-[100] bg-[#0A0E1A]/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in zoom-in duration-300">
    {/* ✅ UPDATED: Changed bg-color to glass-panel and added shadow-premium */}
    <div className="glass-panel rounded-[40px] p-8 w-full max-w-sm relative shadow-premium">
      <button 
        type="button"
        onClick={() => setShowManualLog(false)} 
        className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors"
      >
        <X className="h-6 w-6" />
      </button>
      
      <h3 className="text-xl font-black text-white uppercase italic mb-6">Manual Entry</h3>
      
      <div className="space-y-6">
        <div>
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1 mb-2 block">
            Select Date
          </label>
          <input 
            type="date" 
            value={manualDate}
            onChange={(e) => setManualDate(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-[#95D5B2]/50 transition-colors"
          />
        </div>

        <div>
          <div className="flex justify-between items-end mb-2 px-1">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Duration</label>
            <span className="text-[#95D5B2] font-black italic">{manualHours} Hours</span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="48" 
            value={manualHours}
            onChange={(e) => setManualHours(parseInt(e.target.value))}
            className="w-full accent-[#95D5B2] h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <Button 
          type="button"
          onClick={handleManualSave} 
          className="w-full bg-[#95D5B2] text-[#0A0E1A] font-black uppercase py-8 rounded-[24px] shadow-lg shadow-[#95D5B2]/10 active:scale-95 transition-transform"
        >
          Save Record
        </Button>
      </div>
    </div>
  </div>
)}

      {/* History List */}
      <div className="flex-1 overflow-y-auto px-6 pt-6 pb-32 no-scrollbar">
        {sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="h-20 w-20 bg-white/5 rounded-full flex items-center justify-center mb-4">
               <Calendar className="h-8 w-8 text-gray-700" />
            </div>
            <p className="text-gray-600 uppercase font-black tracking-widest text-[10px]">No history found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => {
              const isSuccess = session.duration >= (session.targetHours * 3600);
              return (
                <div key={session.id} className="bg-white/5 border border-white/10 rounded-[32px] p-5 flex justify-between items-center transition-all hover:bg-white/[0.08] group">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/5 rounded-2xl relative group-hover:bg-[#95D5B2]/10 transition-colors">
                      <Calendar className="h-5 w-5 text-gray-400 group-hover:text-[#95D5B2]" />
                      <div className="absolute -top-1 -right-1">
                        {isSuccess ? (
                          <CheckCircle2 className="h-4 w-4 text-[#95D5B2] fill-[#0A0E1A]" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500 fill-[#0A0E1A]" />
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-[10px] font-black text-gray-500 uppercase mb-1">
                        {new Date(session.startTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3 text-[#95D5B2]/60" />
                        <p className="text-white font-bold text-sm tracking-tight">
                          {session.scheme.name} • <span className="text-gray-400">{(session.duration/3600).toFixed(1)}h</span>
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    type="button"
                    onClick={() => handleDelete(session.id)} 
                    className="text-gray-700 hover:text-red-500 p-2 transition-colors active:scale-90"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}