import { useState } from 'react';
import { Check, Crown, X } from 'lucide-react';
import { Button } from './ui/button.tsx';
import { storage } from '../lib/fastingStore.ts';

const benefits = [
  'Unlimited fasting timers',
  'Advanced statistics & insights',
  'Custom fasting schedules',
  'Weight tracking integration',
  'Export your data',
  'Priority customer support',
  'Ad-free experience',
  'Personalized recommendations',
];

export function PaywallScreen({ onClose }: { onClose: () => void }) {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');

  const handleUpgrade = () => {
    const settings = storage.getSettings();
    storage.saveSettings({ ...settings, isPremium: true });
    
    alert(`Successfully upgraded to ${selectedPlan} Premium!`);
    onClose();
    
    // ✅ FIXED: Using globalThis instead of window for Deno compliance
    globalThis.location.reload(); 
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col h-full bg-[#0A0E1A]">
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-full backdrop-blur-md bg-white/5 hover:bg-white/10 transition-colors z-10 border border-white/10"
      >
        <X className="h-6 w-6 text-gray-300" />
      </button>

      <div className="flex flex-col h-full px-6 pt-16 pb-6 overflow-y-auto">
        <div className="text-center mb-8">
          <div className="relative inline-flex items-center justify-center w-20 h-20 mb-4">
            <div className="absolute inset-0 bg-gradient-to-br from-[#FFB347] to-[#FF9B2B] rounded-3xl blur-xl opacity-60"></div>
            <div className="relative backdrop-blur-md bg-gradient-to-br from-[#FFB347] to-[#FF9B2B] rounded-3xl p-4 border border-[#FFB347]/30">
              <Crown className="h-10 w-10 text-white drop-shadow-lg" />
            </div>
          </div>
          <h1 className="text-white mb-3 text-2xl font-bold">Upgrade to Premium</h1>
          <p className="text-gray-400 max-w-sm mx-auto">
            Unlock all features and take your fasting journey to the next level
          </p>
        </div>

        <div className="space-y-3 mb-8">
          <button
            type="button"
            onClick={() => setSelectedPlan('yearly')}
            className={`w-full p-5 rounded-2xl border transition-all backdrop-blur-md ${
              selectedPlan === 'yearly'
                ? 'border-[#2D6A4F] bg-[#2D6A4F]/10 shadow-[0_0_20px_rgba(45,106,79,0.3)]'
                : 'border-white/10 bg-white/5'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selectedPlan === 'yearly' ? 'border-[#95D5B2] bg-[#95D5B2]' : 'border-gray-500'}`}>
                  {selectedPlan === 'yearly' && <div className="w-2 h-2 bg-[#0A0E1A] rounded-full" />}
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-bold">Yearly</span>
                    <span className="px-2 py-0.5 bg-gradient-to-r from-[#FFB347] to-[#FF9B2B] text-white rounded-full text-[10px] font-bold">SAVE 40%</span>
                  </div>
                  <div className="text-gray-400 text-sm">$2.49/month</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-[#95D5B2]">$29.99</div>
                <div className="text-gray-500 text-xs">/year</div>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedPlan('monthly')}
            className={`w-full p-5 rounded-2xl border transition-all backdrop-blur-md ${
              selectedPlan === 'monthly'
                ? 'border-[#2D6A4F] bg-[#2D6A4F]/10 shadow-[0_0_20px_rgba(45,106,79,0.3)]'
                : 'border-white/10 bg-white/5'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selectedPlan === 'monthly' ? 'border-[#95D5B2] bg-[#95D5B2]' : 'border-gray-500'}`}>
                  {selectedPlan === 'monthly' && <div className="w-2 h-2 bg-[#0A0E1A] rounded-full" />}
                </div>
                <div className="text-left">
                  <span className="text-white font-bold">Monthly</span>
                  <div className="text-gray-400 text-sm">Billed monthly</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-[#95D5B2]">$4.99</div>
                <div className="text-gray-500 text-xs">/month</div>
              </div>
            </div>
          </button>
        </div>

        <div className="backdrop-blur-md bg-white/5 rounded-2xl p-6 border border-white/10 mb-6">
          <h3 className="text-white font-bold mb-4">Premium Benefits</h3>
          <div className="grid grid-cols-1 gap-3">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-center gap-3">
                <Check className="h-4 w-4 text-[#95D5B2]" />
                <span className="text-gray-300 text-sm">{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        <Button
          type="button" // Rule: Ensure all buttons have explicit type
          onClick={handleUpgrade}
          className="w-full bg-gradient-to-r from-[#2D6A4F] to-[#1A4233] text-white rounded-2xl h-14 shadow-lg font-bold text-lg"
        >
          {selectedPlan === 'yearly' ? 'Start 7-Day Free Trial' : 'Upgrade Now'}
        </Button>

        <p className="text-center text-gray-500 mt-4 text-xs">
          Cancel anytime. Secure payment processing.
        </p>
      </div>
    </div>
  );
}