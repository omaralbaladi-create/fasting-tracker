/**
 * StatisticsScreen.tsx
 * Path: src/app/components/StatisticsScreen.tsx
 */
import { BarChart3, TrendingUp, Download, Zap, Timer, Calendar, Activity } from 'lucide-react';
import { calculateStats, downloadCSV, getWeeklyData, storage } from '../lib/fastingStore.ts';
import { Button } from './ui/button.tsx';
import { type Screen } from '../App.tsx'; 

interface StatisticsScreenProps {
  onNavigate: (screen: Screen) => void;
}

export function StatisticsScreen({ onNavigate }: StatisticsScreenProps) {
  const stats = calculateStats();
  const weeklyData = getWeeklyData();
  const profile = storage.getProfile(); // ✅ Pull BMI from profile
  
  const maxHours = Math.max(...weeklyData.map(d => d.hours), 1);

  return (
    <div className="flex flex-col h-full bg-[#0A0E1A] px-6 pt-10 pb-32 overflow-y-auto no-scrollbar animate-in fade-in duration-500">
      {/* HEADER & CSV DOWNLOAD */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-white text-3xl font-bold tracking-tight italic uppercase">Analytics</h1>
        <button 
          type="button" 
          onClick={downloadCSV}
          className="p-3 bg-white/5 border border-white/10 rounded-2xl text-[#95D5B2] hover:bg-white/10 transition-all active:scale-90"
        >
          <Download className="h-5 w-5" />
        </button>
      </div>

      {/* BIOLOGICAL DATA CARD (BMI Integration) */}
      {profile && (
        <div className="mb-6 p-6 bg-blue-500/10 border border-blue-500/20 rounded-[32px] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-2xl">
              <Activity className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Current BMI</p>
              <h3 className="text-white font-black text-xl italic">{profile.bmi}</h3>
            </div>
          </div>
          <div className="text-right">
             <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${profile.bmi < 25 ? 'bg-emerald-500/20 text-emerald-500' : 'bg-orange-500/20 text-orange-500'}`}>
               {profile.bmi < 25 ? 'Optimal' : 'Elevated'}
             </span>
          </div>
        </div>
      )}

      

      {/* CORE PERFORMANCE METRICS */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-[#95D5B2]/20 to-transparent p-6 rounded-[32px] border border-[#95D5B2]/10">
          <Zap className="text-[#95D5B2] mb-3 h-6 w-6" />
          <div className="text-3xl font-black text-white">{stats.totalFasts}</div>
          <div className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Total sessions</div>
        </div>

        <div className="bg-white/5 p-6 rounded-[32px] border border-white/10">
          <Timer className="text-blue-400 mb-3 h-6 w-6" />
          <div className="text-3xl font-black text-white">{stats.avgHours.toFixed(1)}h</div>
          <div className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Avg. Duration</div>
        </div>
      </div>

      {/* WEEKLY ACTIVITY VISUALIZER */}
      <div className="bg-white/5 border border-white/10 rounded-[40px] p-6 mb-6">
        <div className="flex items-center gap-2 mb-8">
          <Calendar className="h-4 w-4 text-gray-500" />
          <h3 className="text-white font-bold text-xs uppercase tracking-[0.2em]">Activity Level</h3>
        </div>
        
        <div className="flex items-end justify-between h-32 gap-3 px-2">
          {weeklyData.map((day, index) => {
            const heightPercentage = (day.hours / maxHours) * 100;
            return (
              <div key={index} className="flex flex-col items-center flex-1 gap-3 group">
                <div className="relative w-full flex justify-center h-full items-end">
                  <div className="absolute -top-8 bg-[#95D5B2] text-[#0A0E1A] text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    {day.hours.toFixed(1)}h
                  </div>
                  <div 
                    className="w-full max-w-[14px] bg-[#95D5B2] rounded-t-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(149,213,178,0.1)]"
                    style={{ height: `${heightPercentage}%`, minHeight: day.hours > 0 ? '6px' : '2px' }}
                  />
                </div>
                <span className="text-[9px] font-black text-gray-600 uppercase tracking-tighter">{day.day}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* PERSONAL RECORDS SECTION */}
      <div className="space-y-4">
        <div className="bg-white/5 border border-white/10 rounded-[32px] p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-500/10 rounded-2xl">
              <TrendingUp className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Longest Fast</p>
              <h3 className="text-white font-black text-2xl">{stats.longestFast.toFixed(1)}h</h3>
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-[32px] p-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-500/10 rounded-2xl">
                <BarChart3 className="h-5 w-5 text-purple-500" />
              </div>
              <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Consistency</p>
            </div>
            <span className="text-white font-black text-xl">{stats.successRate}%</span>
          </div>
          <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/5">
            <div 
              className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full transition-all duration-1000" 
              style={{ width: `${stats.successRate}%` }}
            />
          </div>
        </div>
      </div>

      <Button 
        type="button"
        onClick={() => onNavigate('home')}
        className="mt-10 py-10 rounded-[32px] bg-[#95D5B2] text-[#0A0E1A] font-black uppercase tracking-[0.3em] active:scale-95 transition-all shadow-xl shadow-[#95D5B2]/10"
      >
        Dashboard
      </Button>
    </div>
  );
}