/**
 * ProfileScreen.tsx
 * Path: src/app/components/ProfileScreen.tsx
 */
import { useState, useEffect } from 'react';
import { storage, calculateBMI, type UserProfile } from '../lib/fastingStore.ts';
import { Button } from './ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.tsx';
import { User, Scale, Ruler, Calendar, Info, Loader2 } from 'lucide-react';
import { haptics } from '../lib/haptics.ts';
import { supabase } from '../lib/supabase.ts';

interface ProfileScreenProps {
  onSaveComplete?: () => void;
}

export default function ProfileScreen({ onSaveComplete }: ProfileScreenProps) {
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(
    storage.getProfile() || { 
      name: '', 
      age: 25, 
      weight: 70, 
      height: 170, 
      gender: 'male', 
      bmi: 24.2 
    }
  );

  // Load profile from Supabase on mount to ensure we have the latest cloud data
  useEffect(() => {
    async function loadCloudProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (data && !error) {
          setProfile(data);
          storage.saveProfile(data);
        }
      }
    }
    loadCloudProfile();
  }, []);

  const handleSave = async () => {
    if (!profile.name.trim()) {
      haptics.error();
      globalThis.alert("Please enter your name to continue.");
      return;
    }

    setLoading(true);
    haptics.medium();
    
    const bmiValue = calculateBMI(profile.weight, profile.height);
    const updatedProfile = { ...profile, bmi: bmiValue };
    
    // 1. Save to Local Storage for immediate UI updates
    storage.saveProfile(updatedProfile);
    
    // 2. Sync to Supabase Cloud
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { error } = await supabase
          .from('profiles')
          .update({ 
            name: updatedProfile.name,
            age: updatedProfile.age,
            weight: updatedProfile.weight,
            height: updatedProfile.height,
            bmi: updatedProfile.bmi,
            gender: updatedProfile.gender,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id);

        if (error) throw error;
        console.log("Cloud sync successful");
      }
    } catch (err) {
      // Type-safe error handling to avoid 'any' error
      if (err instanceof Error) {
        console.error("Cloud sync failed:", err.message);
      } else {
        console.error("An unknown error occurred during cloud sync");
      }
    } finally {
      setLoading(false);
      if (onSaveComplete) {
        onSaveComplete();
      }
    }
  };

  const currentBMI = calculateBMI(profile.weight, profile.height);

  return (
    <div className="p-6 space-y-6 pb-24 h-full bg-[#0A0E1A] overflow-y-auto no-scrollbar animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <div className="space-y-2 text-center pt-4">
        <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white">Your Stats</h2>
        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Personalize your journey</p>
      </div>

      <Card className="border-none shadow-2xl bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-[40px] overflow-hidden">
        <CardHeader className="pt-8 pb-4">
          <CardTitle className="text-xl font-black flex items-center justify-center gap-3 text-white italic uppercase tracking-tight">
            <div className="p-3 bg-blue-500/20 rounded-2xl border border-blue-500/20">
              <User className="w-5 h-5 text-blue-400" />
            </div>
            Body Profile
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6 pb-10">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-2">Display Name</label>
            <input 
              type="text" 
              className="w-full p-5 bg-white/5 rounded-3xl border border-white/10 text-white outline-none focus:border-blue-500/50 focus:bg-white/[0.08] transition-all font-bold"
              placeholder="e.g. Alex"
              value={profile.name}
              onChange={(e) => setProfile({...profile, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-2 flex items-center gap-1.5">
                <Calendar className="w-3 h-3" /> Age
              </label>
              <input 
                type="number" 
                inputMode="numeric"
                className="w-full p-5 bg-white/5 rounded-3xl border border-white/10 text-white outline-none focus:border-blue-500/50 font-mono font-bold"
                value={profile.age || ''}
                onChange={(e) => setProfile({...profile, age: parseInt(e.target.value) || 0})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-2 flex items-center gap-1.5">
                <Scale className="w-3 h-3" /> Weight (kg)
              </label>
              <input 
                type="number" 
                inputMode="decimal"
                className="w-full p-5 bg-white/5 rounded-3xl border border-white/10 text-white outline-none focus:border-blue-500/50 font-mono font-bold"
                value={profile.weight || ''}
                onChange={(e) => setProfile({...profile, weight: parseFloat(e.target.value) || 0})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-2 flex items-center gap-1.5">
              <Ruler className="w-3 h-3" /> Height (cm)
            </label>
            <input 
              type="number" 
              inputMode="decimal"
              className="w-full p-5 bg-white/5 rounded-3xl border border-white/10 text-white outline-none focus:border-blue-500/50 font-mono font-bold"
              value={profile.height || ''}
              onChange={(e) => setProfile({...profile, height: parseFloat(e.target.value) || 0})}
            />
          </div>

          <div className="p-6 bg-gradient-to-br from-blue-500/10 to-transparent rounded-[32px] border border-blue-500/20 shadow-inner">
            <div className="flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2 mb-1">
                   <Info className="w-3 h-3 text-blue-400" />
                   <span className="text-blue-400 font-black text-[10px] uppercase tracking-widest">Body Mass Index</span>
                </div>
                <p className="text-[10px] text-gray-500 font-bold">Standard Healthy Range: 18.5 – 24.9</p>
              </div>
              <div className="text-right">
                <span className="text-4xl font-black text-white italic tracking-tighter">
                  {currentBMI}
                </span>
              </div>
            </div>
            <div className="mt-4 h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${currentBMI > 25 ? 'bg-orange-500' : 'bg-blue-500'}`} 
                style={{ width: `${Math.min((currentBMI / 40) * 100, 100)}%` }} 
              />
            </div>
          </div>

          <Button 
            onClick={handleSave}
            disabled={loading}
            className="w-full py-10 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:opacity-70 rounded-[32px] text-xs font-black uppercase tracking-[0.3em] shadow-2xl shadow-blue-900/30 transition-all active:scale-95 text-white flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Syncing Profile...
              </>
            ) : (
              'Confirm Profile'
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}