/**
 * AuthScreen.tsx
 * Path: src/app/components/AuthScreen.tsx
 */
import { useState, useMemo } from 'react';
import { Mail, Lock, ShieldCheck, ArrowRight, Check, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from './ui/button.tsx';
import { type AuthUser } from '../lib/fastingStore.ts'; 
import { supabase } from '../lib/supabase.ts'; 
import { haptics } from '../lib/haptics.ts';

interface AuthScreenProps {
  onAuthComplete: (u: AuthUser) => void;
}

/**
 * ValidationRule Component
 * Displays individual password requirement status
 */
function ValidationRule({ met, text }: { met: boolean; text: string }) {
  return (
    <div className={`flex items-center gap-2 transition-colors ${met ? 'text-[#95D5B2]' : 'text-gray-600'}`}>
      {met ? <Check className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
      <span className="text-[9px] font-bold uppercase tracking-tighter">{text}</span>
    </div>
  );
}

export function AuthScreen({ onAuthComplete }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Password strength calculation
  const strengthMetrics = useMemo(() => ({
    hasUpperCase: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*]/.test(password),
    isLongEnough: password.length >= 8,
  }), [password]);

  const strengthScore = useMemo(() => {
    if (!password) return 0;
    return Object.values(strengthMetrics).filter(Boolean).length;
  }, [strengthMetrics, password]);

  const config = useMemo(() => {
    if (strengthScore <= 1) return { label: 'Weak', color: 'bg-red-500' };
    if (strengthScore === 2) return { label: 'Fair', color: 'bg-orange-500' };
    if (strengthScore === 3) return { label: 'Good', color: 'bg-yellow-500' };
    return { label: 'Strong', color: 'bg-[#95D5B2]' };
  }, [strengthScore]);

  /**
   * REAL SUPABASE AUTH LOGIC
   * Replaced 'any' with type-safe error handling
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // --- LOG IN FLOW ---
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) {
          haptics.success();
          onAuthComplete({ email: data.user.email ?? '', id: data.user.id });
        }
      } else {
        // --- SIGN UP FLOW ---
        if (strengthScore < 3) {
          globalThis.alert("Please choose a stronger password.");
          setLoading(false);
          return;
        }
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) {
          haptics.success();
          onAuthComplete({ email: data.user.email ?? '', id: data.user.id });
        }
      }
    } catch (err: unknown) {
      haptics.error();
      // ✅ Specific Type Narrowing (Fixes the "any" error)
      if (err instanceof Error) {
        globalThis.alert(err.message);
      } else {
        globalThis.alert("An unexpected authentication error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0A0E1A] p-8 justify-center overflow-y-auto no-scrollbar">
      <div className="mb-10 text-center">
        <div className="bg-gradient-to-br from-[#95D5B2] to-emerald-600 h-16 w-16 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/20">
          <ShieldCheck className="h-8 w-8 text-[#0A0E1A]" />
        </div>
        <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">Vault Access</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
          <input 
            type="email" required placeholder="EMAIL" 
            value={email} onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-[#95D5B2] transition-all outline-none disabled:opacity-50"
          />
        </div>

        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
          <input 
            type="password" required placeholder="PASSWORD" 
            value={password} onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-[#95D5B2] transition-all outline-none disabled:opacity-50"
          />
        </div>

        {!isLogin && password.length > 0 && (
          <div className="space-y-3 px-1 animate-in slide-in-from-top-2 duration-300">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Strength: {config.label}</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((step) => (
                  <div key={step} className={`h-1 w-8 rounded-full transition-colors duration-500 ${strengthScore >= step ? config.color : 'bg-white/10'}`} />
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <ValidationRule met={strengthMetrics.isLongEnough} text="8+ Chars" />
              <ValidationRule met={strengthMetrics.hasUpperCase} text="Uppercase" />
              <ValidationRule met={strengthMetrics.hasNumber} text="Number" />
              <ValidationRule met={strengthMetrics.hasSpecial} text="Symbol" />
            </div>
          </div>
        )}
        
        <Button 
          type="submit" 
          disabled={loading || (!isLogin && strengthScore < 3)}
          className={`w-full py-8 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 group transition-all ${
            (loading || (!isLogin && strengthScore < 3)) ? 'bg-white/5 text-gray-500' : 'bg-[#95D5B2] text-[#0A0E1A]'
          }`}
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isLogin ? 'Enter App' : 'Create Vault')}
          {!loading && <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />}
        </Button>
      </form>

      <button
        type="button" 
        onClick={() => setIsLogin(!isLogin)} 
        disabled={loading}
        className="mt-8 text-gray-500 text-[10px] font-black uppercase tracking-widest text-center block w-full hover:text-white disabled:opacity-50"
      >
        {isLogin ? "New user? Initialize Profile" : "Existing user? Authenticate"}
      </button>
    </div>
  );
}