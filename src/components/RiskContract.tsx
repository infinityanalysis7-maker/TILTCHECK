import { ShieldCheck, FileText, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { UserProfile } from '../types';

interface RiskContractProps {
  profile: UserProfile;
  onSign: (updatedProfile: UserProfile) => void;
}

export default function RiskContract({ profile, onSign }: RiskContractProps) {
  const [signatureText, setSignatureText] = useState('');
  const [isHovered, setIsHovered] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignContract = () => {
    if (signatureText.trim().toLowerCase() !== profile.name.trim().toLowerCase()) {
      setErrorMsg(`Signature must exactly match your name: "${profile.name}"`);
      return;
    }

    const updatedProfile: UserProfile = {
      ...profile,
      contractSigned: true,
      contractSignedDate: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
    onSign(updatedProfile);
  };

  const contractContent = `
My Trading Plan & Promise

This plan is my personal promise to trade safely, protect my capital, and never chase losses.

1. My Commitment
I promise that keeping my hard limits is my top priority. I am signing this contract while calm and focused, to make sure I don't break my rules when the market gets exciting or stressful.

2. My Hard Limits
• Maximum daily loss: $${profile.maxDailyLoss} USD
• Maximum consecutive losing trades: ${profile.maxConsecutiveLosses} Losses
• Maximum trades allowed today: ${profile.maxTradesPerSession} Trades

3. Active Blocker Permission
If I cross any of these limits, I authorize TiltCheck to block my TradingView and broker screens. I promise that:
• I will not try to bypass the block or open incognito windows.
• I will immediately step away from my laptop, take a breather, and reset.

4. My Weakness Profile
I recognize that my biggest trap is being a "${profile.primaryPersona === 'Revenge' ? 'Revenge Trader' : profile.primaryPersona === 'FOMO' ? 'FOMO Trader' : profile.primaryPersona === 'Overconfident' ? 'Overconfident Trader' : profile.primaryPersona === 'Fearful' ? 'Fearful Trader' : profile.primaryPersona === 'Perfectionist' ? 'Perfectionist' : 'ADHD/Boredom Trader'}". If I feel emotional or frustrated, I will check in here first before placing another trade.
  `;

  return (
    <div className="min-h-screen bg-[#0B0D10] text-slate-100 flex items-center justify-center font-sans p-6" id="contract-view-container">
      <div className="w-full max-w-2xl bg-[#12161A] border border-slate-900 rounded-2xl p-8 shadow-2xl space-y-6" id="contract-card">
        <div className="flex items-center gap-3 justify-center text-center pb-4 border-b border-slate-950" id="contract-header">
          <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-amber-500">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-sans text-slate-500 uppercase tracking-widest block">My Trading Commitment</span>
            <h1 className="text-sm font-medium text-slate-200">Sign Your Trading Plan</h1>
          </div>
        </div>

        {/* Contract Text Container */}
        <div 
          className="bg-[#0B0D10] border border-slate-950 rounded-xl p-6 max-h-[300px] overflow-y-auto space-y-4 text-xs text-slate-350 leading-relaxed text-left selection:bg-slate-800 selection:text-white font-sans font-light"
          id="contract-body-scrollable"
        >
          {contractContent.split('\n\n').map((paragraph, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {paragraph.trim()}
            </p>
          ))}
        </div>

        {/* Verification and Signing */}
        <div className="space-y-4 pt-4 border-t border-slate-950 text-xs" id="signing-block">
          <p className="text-[11px] text-slate-500 text-left leading-relaxed font-sans">
            To lock in your rules, type your name below exactly as entered (<strong className="text-slate-300 font-mono font-medium">{profile.name}</strong>). This acts as your personal promise to follow your plan.
          </p>

          <div className="space-y-2 text-left" id="signature-input-group">
            <label className="text-[10px] text-slate-400 uppercase tracking-widest block">Sign your plan (type your name)</label>
            <input 
              id="signature-text-input"
              type="text" 
              placeholder={`Type "${profile.name}" to sign`} 
              value={signatureText} 
              onChange={(e) => {
                setSignatureText(e.target.value);
                setErrorMsg('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSignContract()}
              className="w-full px-4 py-3 bg-slate-950 rounded-lg border border-slate-900 hover:border-slate-800 focus:border-amber-500/50 text-xs text-slate-200 placeholder-slate-700 outline-none transition-all font-sans"
            />
            {errorMsg && (
              <p className="text-[10px] text-red-500 mt-1" id="signature-error-text font-mono">
                {errorMsg}
              </p>
            )}
          </div>

          <button
            id="execute-contract-btn"
            onClick={handleSignContract}
            disabled={signatureText.trim().toLowerCase() !== profile.name.trim().toLowerCase()}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-900 disabled:text-slate-600 disabled:border-slate-950 disabled:cursor-not-allowed border border-amber-600 hover:border-amber-500 text-slate-950 font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-950/25 text-xs font-sans"
          >
            <ShieldCheck className="h-4 w-4 text-slate-950" />
            Lock in My Plan
          </button>
        </div>
      </div>
    </div>
  );
}
