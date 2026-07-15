import { Eye, ShieldAlert, Sparkles, Clock, LogOut, Flame, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { SessionLog, UserProfile } from '../types';

interface FocusModeProps {
  profile: UserProfile;
  currentSession: SessionLog | null;
  onExit: () => void;
  onTriggerCooldown: () => void;
}

export default function FocusMode({ profile, currentSession, onExit, onTriggerCooldown }: FocusModeProps) {
  const [breathState, setBreathState] = useState<'inhale' | 'hold' | 'exhale' | 'hold-out'>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [durationString, setDurationString] = useState('00:00:00');

  // Breathing pacer loop (Box breathing: 4s inhale, 4s hold, 4s exhale, 4s hold-out)
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // transition state
          setBreathState((current) => {
            switch (current) {
              case 'inhale': return 'hold';
              case 'hold': return 'exhale';
              case 'exhale': return 'hold-out';
              case 'hold-out': return 'inhale';
              default: return 'inhale';
            }
          });
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Timer of active session
  useEffect(() => {
    if (!currentSession) return;
    const start = new Date(currentSession.startTime).getTime();
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const diff = now - start;
      const hrs = Math.floor(diff / (1000 * 60 * 60)).toString().padStart(2, '0');
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
      const secs = Math.floor((diff % (1000 * 60)) / 1000).toString().padStart(2, '0');
      setDurationString(`${hrs}:${mins}:${secs}`);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSession]);

  const getBreathingText = () => {
    switch (breathState) {
      case 'inhale': return 'Breathe in slowly...';
      case 'hold': return 'Suspend breath...';
      case 'exhale': return 'Release breath...';
      case 'hold-out': return 'Maintain stillness...';
    }
  };

  const getPulseScale = () => {
    switch (breathState) {
      case 'inhale': return 1.4; // expanding
      case 'hold': return 1.4;
      case 'exhale': return 1.0; // contracting
      case 'hold-out': return 1.0;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0D10] text-slate-100 flex flex-col justify-between p-8 font-sans" id="focus-mode-overlay">
      
      {/* Top Header */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between border-b border-slate-900 pb-4 text-xs font-sans" id="focus-header">
        <div className="flex items-center gap-3" id="focus-logo">
          <div className="h-6 w-6 rounded bg-slate-950 border border-slate-900 flex items-center justify-center">
            <span className="text-[9px] font-mono font-bold text-red-500">TC</span>
          </div>
          <span className="font-sans text-slate-400">TiltCheck • Centering focus</span>
        </div>

        <div className="flex items-center gap-4 text-xs font-sans" id="focus-meta">
          <div className="flex items-center gap-1.5 text-slate-500" id="focus-clock-ref">
            <Clock className="h-3.5 w-3.5" />
            <span className="font-mono">{durationString}</span>
          </div>
          <span className="text-[10px] text-emerald-400 bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-900/30 font-mono">
            Focus shield active
          </span>
        </div>
      </header>

      {/* Main Centered Breathing Centering visualization */}
      <main className="flex-1 flex flex-col items-center justify-center space-y-12 max-w-lg mx-auto" id="focus-main">
        
        {/* Breathing Ring */}
        <div className="relative flex items-center justify-center" id="centering-visual-circle">
          {/* Animated Pulsing Halo */}
          <motion.div 
            animate={{ scale: getPulseScale() }}
            transition={{ duration: 4, ease: "easeInOut" }}
            className={`absolute h-40 w-40 rounded-full border-2 opacity-30 ${
              breathState === 'inhale' || breathState === 'hold' ? 'border-cyan-500 bg-cyan-950/10' : 'border-slate-800 bg-slate-950/10'
            }`}
          ></motion.div>

          <div className="absolute h-28 w-28 rounded-full bg-slate-950 border border-slate-900 flex flex-col items-center justify-center" id="inner-visual-stats">
            <span className="text-xl font-mono font-bold text-slate-200">{secondsLeft}s</span>
            <span className="text-[9px] uppercase text-slate-500 tracking-wider">
              {breathState}
            </span>
          </div>
        </div>

        {/* Breathing Guidance Instruction text */}
        <div className="text-center space-y-2 font-sans" id="breathing-guidance-instruction">
          <h2 className="text-sm font-medium tracking-wide text-slate-300">
            {getBreathingText()}
          </h2>
          <p className="text-[11px] text-slate-500 font-light leading-relaxed">
            Focus strictly on the respiratory cycle. Lowering breathing rate directly reduces amygdala activation and cortisol surges, stabilizing risk assessment accuracy.
          </p>
        </div>

        {/* Display Current Locked-in Boundaries */}
        <div className="w-full bg-[#12161A] border border-slate-900 p-4 rounded-xl text-left space-y-3 font-sans" id="focus-rules-ref">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-sans" id="focus-rules-title">
            <Eye className="h-4 w-4 text-cyan-400" />
            <span>Contract boundaries active</span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-[10px] text-slate-500 font-sans" id="focus-rules-grid">
            <div id="rule-ref-loss">
              <span>Max drawdown:</span>
              <span className="block text-slate-200 font-semibold font-mono mt-0.5">${profile.maxDailyLoss}</span>
            </div>
            <div id="rule-ref-trades">
              <span>Max trades allowed:</span>
              <span className="block text-slate-200 font-semibold font-mono mt-0.5">{currentSession ? currentSession.totalTrades : 0} / {profile.maxTradesPerSession}</span>
            </div>
          </div>
        </div>

      </main>

      {/* Bottom Actions footer */}
      <footer className="max-w-md w-full mx-auto flex gap-4 text-xs font-sans" id="focus-footer">
        <button
          id="focus-panic-btn"
          onClick={onTriggerCooldown}
          className="flex-1 py-3.5 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/40 text-rose-400 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <Flame className="h-4 w-4 text-rose-500 animate-pulse" /> Take a Cooldown
        </button>

        <button
          id="focus-exit-btn"
          onClick={onExit}
          className="flex-1 py-3.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          Return to Controls
        </button>
      </footer>

    </div>
  );
}
