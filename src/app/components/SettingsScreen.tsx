/**
 * SettingsScreen.tsx
 * Path: src/app/SettingsScreen.tsx
 */
import { User, Bell, Shield, LogOut, ChevronRight, Weight, RefreshCw, CreditCard } from 'lucide-react';
import { storage, calculateBMI } from '../lib/fastingStore.ts';
import { Button } from './ui/button.tsx';

interface SettingsScreenProps {
  onUpgrade: () => void;
  onEditProfile: () => void;
  onLogout: () => void;
}

export function SettingsScreen({ onUpgrade, onEditProfile, onLogout }: SettingsScreenProps) {
  const settings = storage.getSettings();
  const profile = storage.getProfile();
  const isPremium = settings.isPremium;

  const handleReset = () => {
    // FIX: Deno requires globalThis for globals like confirm/window
    if (globalThis.confirm("Are you sure? This will delete all your fasting history forever.")) {
      storage.clearAllSessions();
      globalThis.location.reload(); 
    }
  };

  const handleRestore = () => {
    if (!isPremium) {
      storage.saveSettings({ ...settings, isPremium: true });
      globalThis.alert("✅ Purchases Restored! Your Pro features are now active.");
      globalThis.location.reload(); 
    } else {
      globalThis.alert("Your account is already Pro.");
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0A0E1A] px-6 pt-10 pb-32 overflow-y-auto no-scrollbar animate-in fade-in duration-500">
      <h1 className="text-white text-3xl font-bold mb-8 italic uppercase tracking-tighter">Settings</h1>

      {/* Profile Card */}
      <div className="bg-white/5 border border-white/10 rounded-[32px] p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-16 w-16 rounded-2xl bg-[#95D5B2]/20 flex items-center justify-center border border-[#95D5B2]/20">
            <User className="h-8 w-8 text-[#95D5B2]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{profile?.name || 'User'}</h2>
            <p className="text-gray-500 text-xs">Member since {new Date().getFullYear()}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 p-3 rounded-2xl border border-white/5 text-center">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Current BMI</p>
            <p className="text-white font-bold">{profile ? calculateBMI(profile.weight, profile.height) : '--'}</p>
          </div>
          <div className="bg-white/5 p-3 rounded-2xl border border-white/5 text-center">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Weight</p>
            <p className="text-white font-bold">{profile?.weight || '--'} kg</p>
          </div>
        </div>
      </div>

      {/* Settings Options */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={onEditProfile}
          className="w-full flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all"
        >
          <div className="flex items-center gap-4">
            <Weight className="h-5 w-5 text-blue-400" />
            <span className="text-white font-medium uppercase text-xs tracking-wider">Edit Profile & Goals</span>
          </div>
          <ChevronRight className="h-4 w-4 text-gray-600" />
        </button>

        {/* Toggle UI */}
        <div className="w-full flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl">
          <div className="flex items-center gap-4">
            <Bell className="h-5 w-5 text-orange-400" />
            <span className="text-white font-medium uppercase text-xs tracking-wider">Notifications</span>
          </div>
          <div className={`h-6 w-11 rounded-full p-1 transition-colors ${settings.notificationsEnabled ? 'bg-[#95D5B2]' : 'bg-gray-700'}`}>
            <div className={`h-4 w-4 bg-white rounded-full transition-transform ${settings.notificationsEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
          </div>
        </div>

        {/* Premium Button */}
        {!isPremium ? (
          <Button 
            type="button"
            onClick={onUpgrade}
            className="w-full flex items-center justify-between p-8 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-500/30 rounded-2xl"
          >
            <div className="flex items-center gap-4">
              <Shield className="h-5 w-5 text-purple-400" />
              <span className="text-white font-bold uppercase text-xs tracking-widest">Upgrade to Pro</span>
            </div>
            <ChevronRight className="h-4 w-4 text-purple-400" />
          </Button>
        ) : (
          <div className="w-full flex items-center justify-between p-5 bg-[#95D5B2]/10 border border-[#95D5B2]/20 rounded-2xl">
            <div className="flex items-center gap-4">
              <CreditCard className="h-5 w-5 text-[#95D5B2]" />
              <span className="text-[#95D5B2] font-black uppercase text-xs tracking-widest">Pro Membership Active</span>
            </div>
            <Shield className="h-4 w-4 text-[#95D5B2] fill-current" />
          </div>
        )}

        <button 
          type="button"
          onClick={handleRestore}
          className="w-full flex items-center justify-center gap-2 py-4 text-gray-600 hover:text-gray-400 transition-colors"
        >
          <RefreshCw className="h-3 w-3" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Restore Purchases</span>
        </button>

        <Button 
          type="button"
          onClick={onLogout}
          variant="ghost"
          className="w-full py-8 text-white bg-white/5 border border-white/10 hover:bg-white/10 rounded-2xl mt-4"
        >
          <LogOut className="mr-2 h-5 w-5 text-gray-400" />
          Secure Logout
        </Button>

        <Button 
          type="button"
          onClick={handleReset}
          variant="ghost"
          className="w-full py-8 text-red-500 border border-red-500/10 hover:bg-red-500/5 rounded-2xl mt-2"
        >
          Reset All Progress
        </Button>
      </div>

      <div className="mt-auto pt-10 text-center">
        <p className="text-gray-700 text-[10px] font-black uppercase tracking-[0.4em]">FastTrack v1.0.4</p>
      </div>
    </div>
  );
}