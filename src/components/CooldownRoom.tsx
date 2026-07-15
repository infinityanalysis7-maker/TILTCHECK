import { Flame, ShieldAlert, CheckCircle2, Sparkles, Heart, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useEffect, useRef } from 'react';
import { SessionLog, UserProfile } from '../types';

interface CooldownRoomProps {
  profile: UserProfile;
  currentSession: SessionLog | null;
  onFinishedCooldown: () => void;
}

export default function CooldownRoom({ profile, currentSession, onFinishedCooldown }: CooldownRoomProps) {
  const [breathState, setBreathState] = useState<'inhale' | 'hold' | 'exhale' | 'hold-out'>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [soundProgress, setSoundProgress] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  // Box Breathing cycle state-machine
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          let nextState: 'inhale' | 'hold' | 'exhale' | 'hold-out';
          
          setBreathState((current) => {
            switch (current) {
              case 'inhale':
                nextState = 'hold';
                break;
              case 'hold':
                nextState = 'exhale';
                break;
              case 'exhale':
                nextState = 'hold-out';
                break;
              case 'hold-out':
                nextState = 'inhale';
                setCompletedCycles((c) => c + 1);
                break;
              default:
                nextState = 'inhale';
            }
            return nextState;
          });

          // Adjust synth parameters to match breathing
          adjustAudioForState(nextState!);

          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Web Audio synth generator
  const startAudio = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, ctx.currentTime); // low peaceful pitch

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, ctx.currentTime);
      filter.Q.setValueAtTime(1.5, ctx.currentTime);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();

      oscRef.current = osc;
      filterRef.current = filter;
      gainRef.current = gain;

      setAudioEnabled(true);
      adjustAudioForState(breathState);
    } catch (e) {
      console.error("Web Audio Init failed:", e);
    }
  };

  const stopAudio = () => {
    if (oscRef.current) {
      try { oscRef.current.stop(); } catch (e) {}
    }
    if (audioCtxRef.current) {
      try { audioCtxRef.current.close(); } catch (e) {}
    }
    oscRef.current = null;
    audioCtxRef.current = null;
    setAudioEnabled(false);
  };

  const adjustAudioForState = (state: 'inhale' | 'hold' | 'exhale' | 'hold-out') => {
    if (!audioCtxRef.current || !oscRef.current || !filterRef.current || !gainRef.current) return;
    
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;

    switch (state) {
      case 'inhale':
        // sweep filter frequency up and slightly increase pitch
        filterRef.current.frequency.exponentialRampToValueAtTime(800, now + 4);
        oscRef.current.frequency.linearRampToValueAtTime(165, now + 4); // A chord harmonic
        gainRef.current.gain.linearRampToValueAtTime(0.12, now + 4);
        break;
      case 'hold':
        // keep static and quiet
        filterRef.current.frequency.setValueAtTime(800, now);
        oscRef.current.frequency.setValueAtTime(165, now);
        gainRef.current.gain.linearRampToValueAtTime(0.06, now + 4);
        break;
      case 'exhale':
        // sweep filter down and decrease pitch
        filterRef.current.frequency.exponentialRampToValueAtTime(250, now + 4);
        oscRef.current.frequency.linearRampToValueAtTime(110, now + 4);
        gainRef.current.gain.linearRampToValueAtTime(0.10, now + 4);
        break;
      case 'hold-out':
        // near silence
        filterRef.current.frequency.setValueAtTime(250, now);
        oscRef.current.frequency.setValueAtTime(110, now);
        gainRef.current.gain.linearRampToValueAtTime(0.02, now + 4);
        break;
    }
  };

  // Cleanup audio context on unmount
  useEffect(() => {
    return () => {
      if (oscRef.current) {
        try { oscRef.current.stop(); } catch (e) {}
      }
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close(); } catch (e) {}
      }
    };
  }, []);

  const getBreathInstructions = () => {
    switch (breathState) {
      case 'inhale': return 'Slowly inhale fresh air. Fill your diaphragm.';
      case 'hold': return 'Suspend. Experience total physical stillness.';
      case 'exhale': return 'Slowly release. Release cortisol and heat.';
      case 'hold-out': return 'Hold empty. Let the tension fully disperse.';
    }
  };

  const progressPct = Math.min(100, (completedCycles / 4) * 100);

  return (
    <div className="min-h-screen bg-[#07090C] text-slate-100 flex items-center justify-center font-sans p-6" id="cooldown-room-view">
      <div className="w-full max-w-xl bg-[#0B0D10] border border-red-950/20 rounded-2xl p-8 shadow-2xl space-y-8 relative overflow-hidden" id="cooldown-card">
        
        {/* Background ambient glowing colors matching breathing state */}
        <div className={`absolute -top-32 -left-32 h-64 w-64 rounded-full blur-[120px] transition-all duration-1000 opacity-20 ${
          breathState === 'inhale' ? 'bg-cyan-500' : breathState === 'exhale' ? 'bg-indigo-500' : 'bg-red-500'
        }`} id="ambient-glow"></div>

        <div className="flex items-center gap-3 justify-between border-b border-slate-900 pb-4" id="cooldown-header">
          <div className="flex items-center gap-3 text-left">
            <div className="p-2 bg-red-950/20 rounded-lg border border-red-900/30 text-rose-500 animate-pulse">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Emergency Speed Bump</span>
              <h1 className="text-sm font-medium text-rose-400">The Cooldown Room</h1>
            </div>
          </div>

          {/* Ambient Sound Toggle */}
          <button
            id="sound-toggle-btn"
            onClick={audioEnabled ? stopAudio : startAudio}
            className={`p-2 rounded-lg border transition-all cursor-pointer ${
              audioEnabled 
                ? 'bg-emerald-950/20 border-emerald-900/30 text-emerald-400' 
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
            title={audioEnabled ? 'Mute calming sound' : 'Play calming sound'}
          >
            {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>

        {/* Cooldown Reason Indicator */}
        <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-xl flex items-start gap-3 text-left font-sans" id="cooldown-alert">
          <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xs font-semibold text-rose-300 tracking-wide">Trading terminal is locked</h3>
            <p className="text-[11px] text-slate-400 font-light leading-relaxed font-sans">
              Your trading parameters have crossed your daily limits. Complete <strong>4 breathing cycles</strong> to drop your adrenaline, clear your head, and unlock the reflection ledger.
            </p>
          </div>
        </div>

        {/* Breathing Ring visualizer */}
        <div className="flex flex-col items-center justify-center py-6" id="breathing-coach-visual">
          <div className="relative flex items-center justify-center" id="ring-container">
            <motion.div
              animate={{ 
                scale: breathState === 'inhale' || breathState === 'hold' ? 1.5 : 1.0,
                opacity: breathState === 'hold-out' ? 0.3 : 0.8
              }}
              transition={{ duration: 4, ease: "easeInOut" }}
              className={`absolute h-36 w-36 rounded-full border-2 border-dashed ${
                breathState === 'inhale' || breathState === 'hold' ? 'border-cyan-500/40' : 'border-indigo-500/40'
              }`}
            ></motion.div>

            <div className="absolute h-24 w-24 rounded-full bg-[#07090C] border border-slate-900 flex flex-col items-center justify-center" id="centering-timer-display">
              <span className="text-2xl font-mono font-bold text-slate-200">{secondsLeft}s</span>
              <span className="text-[9px] font-mono uppercase text-slate-500 tracking-wider">
                {breathState}
              </span>
            </div>
          </div>

          <div className="text-center mt-12 space-y-2 max-w-sm" id="instructor-text-box">
            <h3 className="text-sm font-medium text-slate-200">{getBreathInstructions()}</h3>
            <p className="text-[11px] text-slate-500 font-light font-sans">Completed: {completedCycles} / 4 box cycles</p>
          </div>
        </div>

        {/* Cycling Progress Bar */}
        <div className="space-y-2 text-left" id="cooldown-progress-panel">
          <div className="flex justify-between text-[10px] text-slate-500 font-sans" id="cycles-progress-lbl">
            <span>Physiological recovery</span>
            <span className="font-mono">{Math.round(progressPct)}% Complete</span>
          </div>
          <div className="w-full bg-[#07090C] h-1.5 rounded-full overflow-hidden border border-slate-950" id="progress-bar-container">
            <div 
              className={`h-full transition-all duration-500 ${completedCycles >= 4 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
              style={{ width: `${progressPct}%` }}
              id="cooldown-progress-bar"
            ></div>
          </div>
        </div>

        {/* Completed Room CTA */}
        {completedCycles >= 4 ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-emerald-950/20 border border-emerald-900/40 rounded-xl space-y-4"
            id="cooldown-success-panel"
          >
            <div className="flex items-start gap-3 text-left">
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold text-emerald-400 tracking-wide">Adrenaline stabilized</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed font-light font-sans">
                  Your body is out of the red zone. Heart rate and blood pressure are dropping. You can now enter the Reflection Room to log what happened.
                </p>
              </div>
            </div>

            <button
              id="proceed-reflection-btn"
              onClick={() => {
                stopAudio();
                onFinishedCooldown();
              }}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg font-sans"
            >
              Enter Reflection Room
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ) : (
          <div className="text-[10px] text-slate-600 font-sans italic" id="cooldown-awaiting">
            Rules enforcement active. Finish 4 cycles of breathing before you can log notes.
          </div>
        )}

      </div>
    </div>
  );
}
