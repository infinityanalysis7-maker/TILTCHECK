import { ArrowRight, ArrowLeft, Shield, User, CircleAlert, CheckCircle, Chrome } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { UserProfile, TradingPersonaType } from '../types';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [persona, setPersona] = useState<TradingPersonaType>('Revenge');
  const [maxDailyLoss, setMaxDailyLoss] = useState(500);
  const [maxConsecutiveLosses, setMaxConsecutiveLosses] = useState(3);
  const [maxTrades, setMaxTrades] = useState(5);
  const [extensionInstalled, setExtensionInstalled] = useState(false);

  const handleNext = () => {
    if (step === 1 && !name.trim()) return;
    setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleFinish = () => {
    const profile: UserProfile = {
      name,
      isGuest: false,
      onboarded: true,
      primaryPersona: persona,
      maxDailyLoss,
      maxConsecutiveLosses,
      maxTradesPerSession: maxTrades,
      contractSigned: false,
      hasExtensionInstalled: extensionInstalled,
      xp: extensionInstalled ? 250 : 100,
      level: 1,
      streak: 1,
      shields: extensionInstalled ? 3 : 1,
      achievements: extensionInstalled ? ['blocker_connected'] : [],
    };
    onComplete(profile);
  };

  const personas: { type: TradingPersonaType; label: string; desc: string; quote: string }[] = [
    {
      type: 'Revenge',
      label: 'The Revenge Trader',
      desc: 'You experience a strong urge to win back capital immediately after a losing trade, leading to oversized, unplanned positions.',
      quote: '"I just need to break even before I shut down the laptop."'
    },
    {
      type: 'FOMO',
      label: 'The FOMO Trader',
      desc: 'You chase green candles and jump into trades late because you cannot bear the discomfort of watching price leave without you.',
      quote: '"I knew it was going to run. I should have entered sooner."'
    },
    {
      type: 'Overconfident',
      label: 'The Overconfident Trader',
      desc: 'A winning streak makes you feel invincible. You double your size, break risk rules, and wipe out weeks of gains on one bad trade.',
      quote: '"My setup is perfect today. I can size up 3x."'
    },
    {
      type: 'Fearful',
      label: 'The Fearful Trader',
      desc: 'You hesitate on pristine setups due to past losses, and cut winning trades short because you are terrified the profit will vanish.',
      quote: '"Let me just secure $50. I don\'t want to lose this gain."'
    },
    {
      type: 'Perfectionist',
      label: 'The Perfectionist',
      desc: 'You expect 100% win rate. When a trade hits your stop-loss and immediately runs to your target, you experience immense frustration.',
      quote: '"This market is completely rigged. My analysis was correct."'
    },
    {
      type: 'ADHD',
      label: 'The ADHD / Boredom Trader',
      desc: 'You trade when there are no setups simply for the dopamine and action. Waiting hours for a clean chart feels physically uncomfortable.',
      quote: '"Let me just put a small size on this micro-trend to see what happens."'
    }
  ];

  return (
    <div className="min-h-screen bg-[#0B0D10] text-slate-100 flex items-center justify-center font-sans p-6" id="onboarding-container">
      <div className="w-full max-w-xl bg-[#12161A] border border-slate-900 rounded-2xl p-8 shadow-2xl space-y-8 relative overflow-hidden" id="onboarding-card">
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-slate-950" id="onboarding-progress-bg">
          <div 
            className="h-full bg-red-500 transition-all duration-300" 
            style={{ width: `${(step / 4) * 100}%` }}
            id="onboarding-progress-bar"
          ></div>
        </div>

        {/* Steps */}
        {step === 1 && (
          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6 text-left"
            id="step-1"
          >
            <div className="flex items-center gap-3" id="step-1-header">
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-red-400">
                <User className="h-4 w-4" />
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Step 1: Your Profile</span>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-medium tracking-tight text-slate-100">Welcome to TiltCheck!</h2>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Let's set up your profile to start protecting your trading capital. What name should we put on your trading plan?
              </p>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest block font-sans">Your name or nickname</label>
              <input 
                id="name-input"
                type="text" 
                placeholder="Enter your name..." 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && name.trim() && handleNext()}
                className="w-full px-4 py-3 bg-slate-950 rounded-lg border border-slate-900 hover:border-slate-800 focus:border-red-500/50 text-xs text-slate-200 placeholder-slate-700 outline-none transition-all"
                autoFocus
              />
            </div>

            <button
              id="step-1-next"
              onClick={handleNext}
              disabled={!name.trim()}
              className="w-full py-3 bg-slate-100 hover:bg-white text-slate-950 text-xs font-semibold rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer font-sans"
            >
              Next step
              <ArrowRight className="h-3.5 w-3.5 text-slate-950" />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6 text-left"
            id="step-2"
          >
            <div className="flex items-center gap-3" id="step-2-header">
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-red-400">
                <Shield className="h-4 w-4" />
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">Step 2: Your Weakness</span>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-medium tracking-tight text-slate-100">Where do you lose money?</h2>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Tell us what emotional trap you usually fall into. This helps us customize your protection rules.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[250px] overflow-y-auto pr-1" id="personas-selection">
              {personas.map((p) => (
                <button
                  id={`persona-btn-${p.type}`}
                  key={p.type}
                  onClick={() => setPersona(p.type)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    persona === p.type 
                      ? 'bg-slate-950 border-red-500/50 text-slate-100 shadow-md' 
                      : 'bg-slate-950/40 border-slate-900 hover:border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-xs font-medium">{p.label}</div>
                  <p className="text-[10px] font-light text-slate-500 mt-1.5 leading-relaxed">{p.desc}</p>
                  <p className="text-[10px] italic text-slate-600 mt-2 font-sans">
                    {p.quote}
                  </p>
                </button>
              ))}
            </div>

            <div className="flex justify-between gap-3 pt-2 text-xs" id="step-2-actions">
              <button
                id="step-2-back"
                onClick={handleBack}
                className="px-4 py-3 bg-slate-950 hover:bg-slate-900 border border-slate-900 text-slate-400 rounded-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button
                id="step-2-next"
                onClick={handleNext}
                className="flex-1 py-3 bg-slate-100 hover:bg-white text-slate-950 font-medium rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                Calibrate Rules
                <ArrowRight className="h-3.5 w-3.5 text-slate-950" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6 text-left"
            id="step-3"
          >
            <div className="flex items-center gap-3" id="step-3-header">
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-red-400">
                <CircleAlert className="h-4 w-4" />
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">Step 3: Your Limits</span>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-medium tracking-tight text-slate-100">Set your boundaries.</h2>
              <p className="text-xs text-slate-400 leading-relaxed font-light font-sans">
                These are your hard limits. If you cross them during the day, TiltCheck will step in and block your trading screen.
              </p>
            </div>

            <div className="space-y-5 py-2" id="risk-inputs">
              <div className="space-y-2" id="input-daily-loss">
                <div className="flex justify-between text-[10px] text-slate-400 font-sans">
                  <span className="uppercase tracking-widest">Max loss allowed today (USD)</span>
                  <span className="text-red-400 font-bold font-sans">${maxDailyLoss}</span>
                </div>
                <input 
                  id="daily-loss-range"
                  type="range" 
                  min="100" 
                  max="5000" 
                  step="100"
                  value={maxDailyLoss} 
                  onChange={(e) => setMaxDailyLoss(Number(e.target.value))}
                  className="w-full accent-red-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] font-sans text-slate-600">
                  <span>$100</span>
                  <span>$5,000</span>
                </div>
              </div>

              <div className="space-y-2" id="input-consecutive-losses">
                <div className="flex justify-between text-[10px] text-slate-400 font-sans">
                  <span className="uppercase tracking-widest">Max consecutive losing trades</span>
                  <span className="text-red-400 font-bold font-sans">{maxConsecutiveLosses} Losses</span>
                </div>
                <input 
                  id="consecutive-losses-range"
                  type="range" 
                  min="2" 
                  max="10" 
                  step="1"
                  value={maxConsecutiveLosses} 
                  onChange={(e) => setMaxConsecutiveLosses(Number(e.target.value))}
                  className="w-full accent-red-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] font-sans text-slate-600">
                  <span>2 Losses</span>
                  <span>10 Losses</span>
                </div>
              </div>

              <div className="space-y-2" id="input-max-trades">
                <div className="flex justify-between text-[10px] text-slate-400 font-sans">
                  <span className="uppercase tracking-widest">Max trades allowed today</span>
                  <span className="text-red-400 font-bold font-sans">{maxTrades} Trades</span>
                </div>
                <input 
                  id="max-trades-range"
                  type="range" 
                  min="3" 
                  max="20" 
                  step="1"
                  value={maxTrades} 
                  onChange={(e) => setMaxTrades(Number(e.target.value))}
                  className="w-full accent-red-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] font-mono text-slate-600">
                  <span>3 Trades</span>
                  <span>20 Trades</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between gap-3 pt-2 text-xs" id="step-3-actions">
              <button
                id="step-3-back"
                onClick={handleBack}
                className="px-4 py-3 bg-slate-950 hover:bg-slate-900 border border-slate-900 text-slate-400 rounded-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button
                id="step-3-next"
                onClick={handleNext}
                className="flex-1 py-3 bg-slate-100 hover:bg-white text-slate-950 font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer font-sans"
              >
                Connect Blocker
                <ArrowRight className="h-3.5 w-3.5 text-slate-950" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6 text-left"
            id="step-4"
          >
            <div className="flex items-center gap-3" id="step-4-header">
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-red-400">
                <Chrome className="h-4 w-4" />
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">Step 4: Active Blocker</span>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-medium tracking-tight text-slate-100">Ready to stay safe?</h2>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Our local blocker sits directly in your browser. It freezes TradingView or your broker when you reach your limits, saving you from blowing your account.
              </p>
            </div>

            <div className="p-4 bg-slate-950 rounded-lg border border-slate-900 space-y-4" id="extension-panel">
              <div className="flex items-center justify-between" id="ext-toggle-container">
                <div className="flex items-center gap-3" id="ext-status">
                  <div className={`h-2.5 w-2.5 rounded-full ${extensionInstalled ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`}></div>
                  <span className="text-xs text-slate-300">
                    {extensionInstalled ? 'Active Blocker Connected' : 'Active Blocker Disconnected'}
                  </span>
                </div>
                
                <button
                  id="toggle-extension-mock"
                  onClick={() => setExtensionInstalled(!extensionInstalled)}
                  className={`px-3 py-1 text-[10px] rounded border transition-all cursor-pointer ${
                    extensionInstalled 
                      ? 'bg-slate-900 text-slate-500 border-slate-800' 
                      : 'bg-red-950/20 text-red-400 border-red-900/30 hover:bg-red-950/40'
                  }`}
                >
                  {extensionInstalled ? 'Disconnect Blocker' : 'Connect Blocker'}
                </button>
              </div>

              <p className="text-[10px] text-slate-500 leading-relaxed font-light font-sans">
                No cloud tracking, no signups, and absolute local privacy. Your limits stay on your machine, keeping your finger off the trigger when things get intense.
              </p>
            </div>

            <div className="flex justify-between gap-3 pt-2 text-xs" id="step-4-actions">
              <button
                id="step-4-back"
                onClick={handleBack}
                className="px-4 py-3 bg-slate-950 hover:bg-slate-900 border border-slate-900 text-slate-400 rounded-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button
                id="step-4-finish"
                onClick={handleFinish}
                className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/20 font-sans"
              >
                Save Plan & Sign Contract
                <CheckCircle className="h-3.5 w-3.5 text-slate-950" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
