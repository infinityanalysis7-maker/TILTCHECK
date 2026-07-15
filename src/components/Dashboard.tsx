import { ShieldAlert, Sparkles, Clock, Eye, Lock, Flame, Info, CheckCircle2, AlertCircle, Puzzle, ArrowRight, Award, Zap, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { SessionLog, EmotionalCheckin, UserProfile, MorningCheck } from '../types';
import { shouldTriggerHardLock } from '../utils/sessionLogic';

interface DashboardProps {
  profile: UserProfile;
  morningCheck: MorningCheck | null;
  currentSession: SessionLog | null;
  onUpdateSession: (session: SessionLog) => void;
  onTriggerCooldown: () => void;
  onEnterFocusMode: () => void;
  onCloseSession: () => void;
  onNavigateToTab?: (tab: 'dashboard' | 'journal' | 'analytics' | 'extension' | 'reflection' | 'research') => void;
}

export default function Dashboard({
  profile,
  morningCheck,
  currentSession,
  onUpdateSession,
  onTriggerCooldown,
  onEnterFocusMode,
  onCloseSession,
  onNavigateToTab,
}: DashboardProps) {
  const [sessionTime, setSessionTime] = useState('00:00:00');
  
  // Emotional parameters state
  const [greed, setGreed] = useState(3);
  const [fear, setFear] = useState(3);
  const [frustration, setFrustration] = useState(2);
  const [impulsivity, setImpulsivity] = useState(2);
  
  // Custom states for behavioral guidance
  const [showLossWarning, setShowLossWarning] = useState(false);
  const [lastActionTimestamp, setLastActionTimestamp] = useState<string | null>(null);

  // Calculate current tilt risk index (0 to 100)
  const calculateTiltRisk = () => {
    const base = (greed + fear + frustration + impulsivity) * 2.5;
    const lossMultiplier = currentSession ? currentSession.losses * 15 : 0;
    return Math.min(100, Math.round(base + lossMultiplier));
  };

  const tiltRisk = calculateTiltRisk();

  // Active session timer
  useEffect(() => {
    if (!currentSession || currentSession.status !== 'active') return;

    const start = Date.parse(currentSession.startTime);
    if (Number.isNaN(start)) {
      setSessionTime('00:00:00');
      return;
    }

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const diff = Math.max(0, now - start);
      const hrs = Math.floor(diff / (1000 * 60 * 60)).toString().padStart(2, '0');
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
      const secs = Math.floor((diff % (1000 * 60)) / 1000).toString().padStart(2, '0');
      setSessionTime(`${hrs}:${mins}:${secs}`);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSession]);

  if (!currentSession) return null;

  const handleLogTrade = (type: 'win' | 'loss') => {
    const updated = { ...currentSession };
    const timestamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setLastActionTimestamp(timestamp);

    if (type === 'win') {
      updated.wins += 1;
      updated.totalTrades += 1;
      updated.netProfitLoss += 250; // standard simulated gain
      setShowLossWarning(false);
    } else {
      updated.losses += 1;
      updated.totalTrades += 1;
      updated.netProfitLoss -= 300; // standard simulated loss
      
      // Flash direct micro-intervention warning instead of simple logger text
      setShowLossWarning(true);
      // Elevate frustration and impulsivity parameters automatically to represent physiological response
      setFrustration(prev => Math.min(10, prev + 2));
      setImpulsivity(prev => Math.min(10, prev + 1));
    }

    // Direct Precommitment threshold triggers
    const isLossLimitBreached = Math.abs(updated.netProfitLoss) >= profile.maxDailyLoss;
    const isConsecutiveLossBreached = shouldTriggerHardLock(updated, profile);
    const isMaxTradesBreached = updated.totalTrades >= profile.maxTradesPerSession;

    if (isConsecutiveLossBreached) {
      setTimeout(() => {
        updated.cooldownTriggered = true;
        updated.cooldownCount += 1;
        updated.status = 'cooldown';
        onUpdateSession(updated);
        onTriggerCooldown();
      }, 1500);
    } else if (isLossLimitBreached || isMaxTradesBreached) {
      setTimeout(() => {
        updated.cooldownTriggered = true;
        updated.cooldownCount += 1;
        updated.status = 'cooldown';
        onUpdateSession(updated);
        onTriggerCooldown();
      }, 1500); // short delay so they see the behavioral intervention warning first
    } else {
      onUpdateSession(updated);
    }
  };

  const handlePsychologicalCheckin = (stateUpdate: { greed?: number; fear?: number; frustration?: number; impulsivity?: number; label: string }) => {
    if (stateUpdate.greed !== undefined) setGreed(stateUpdate.greed);
    if (stateUpdate.fear !== undefined) setFear(stateUpdate.fear);
    if (stateUpdate.frustration !== undefined) setFrustration(stateUpdate.frustration);
    if (stateUpdate.impulsivity !== undefined) setImpulsivity(stateUpdate.impulsivity);

    const checkin: EmotionalCheckin = {
      id: Math.random().toString(),
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      greed: stateUpdate.greed ?? greed,
      fear: stateUpdate.fear ?? fear,
      frustration: stateUpdate.frustration ?? frustration,
      impulsivity: stateUpdate.impulsivity ?? impulsivity,
      triggerSource: 'Manual',
      notes: `Felt: ${stateUpdate.label}`
    };

    const updated = {
      ...currentSession,
      emotionalChecks: [...currentSession.emotionalChecks, checkin]
    };

    onUpdateSession(updated);
  };

  const triggerManualCooldown = () => {
    const updated = {
      ...currentSession,
      cooldownTriggered: true,
      cooldownCount: currentSession.cooldownCount + 1,
      status: 'cooldown' as const
    };
    onUpdateSession(updated);
    onTriggerCooldown();
  };

  // Determine the critical next action guidance
  const getActionGuidance = () => {
    if (showLossWarning) {
      return {
        title: "Time to pause.",
        subtitle: "Walk away from your screens for 5 minutes. The next trade is statistically your most emotional.",
        color: "text-rose-400 bg-rose-950/25 border-rose-900/30",
        actionText: "Stand up and walk away.",
        brainState: "Stressed",
        impulseLevel: "Very High",
        decisionQuality: "Risky",
        recovery: "5-minute break"
      };
    }
    if (tiltRisk >= 70) {
      return {
        title: "Your stress is running high.",
        subtitle: "Your check-ins show frustration or FOMO. Take a quick breather to cool down.",
        color: "text-amber-400 bg-amber-950/20 border-amber-900/30 animate-pulse",
        actionText: "Take a 4-cycle breathing break.",
        brainState: "Frustrated",
        impulseLevel: "High",
        decisionQuality: "Risky",
        recovery: "4-cycle breathing"
      };
    }
    if (currentSession.totalTrades >= profile.maxTradesPerSession - 1) {
      return {
        title: "Almost done for today.",
        subtitle: "Your commitment contract allows just 1 more trade. Make it count.",
        color: "text-cyan-400 bg-slate-900 border-slate-800",
        actionText: "Trade carefully or stop here.",
        brainState: "Tired",
        impulseLevel: "Medium",
        decisionQuality: "Careful",
        recovery: "Read your rules"
      };
    }
    return {
      title: "You are clear and focused.",
      subtitle: "Stick to your setups and follow your trading rules.",
      color: "text-emerald-400 bg-emerald-950/10 border-emerald-900/20",
      actionText: "Stick to your plan.",
      brainState: "Clear",
      impulseLevel: "Low",
      decisionQuality: "Excellent",
      recovery: "Follow plan"
    };
  };

  const guidance = getActionGuidance();

  return (
    <div className="max-w-4xl w-full mx-auto p-6 space-y-8 text-slate-100 font-sans animate-fade-in" id="session-dashboard">
      
      {/* Soft header bar */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center py-4 border-b border-slate-900 gap-4" id="dashboard-header-bar">
        <div className="flex items-center gap-4" id="dashboard-header-profile">
          <div className="h-9 w-9 rounded-full bg-slate-900 flex items-center justify-center border border-slate-800 text-slate-300">
            <span className="font-mono text-xs font-bold text-slate-400">{profile.name.substring(0, 2).toUpperCase()}</span>
          </div>
          <div className="text-left">
            <h1 className="text-sm font-medium text-slate-200">Active Blocker Shield</h1>
            <p className="text-xs text-slate-500 font-light mt-0.5">
              Protecting {profile.name} under {profile.primaryPersona === 'Revenge' ? 'Revenge-Trading' : profile.primaryPersona === 'FOMO' ? 'FOMO' : 'Cognitive'} lockout protocol
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs animate-fade-in" id="dashboard-header-stats">
          <div className="flex items-center gap-1.5 text-slate-500" id="stat-duration">
            <Clock className="h-3.5 w-3.5 text-slate-600" />
            <span className="font-mono text-slate-300 tracking-wider text-xs">{sessionTime}</span>
          </div>

          <button 
            id="focus-mode-toggle-btn"
            onClick={onEnterFocusMode}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-sans rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 text-slate-400" />
            Immersive Focus
          </button>
        </div>
      </header>

      {/* Chrome Extension Guardrail Promo/Setup Box */}
      {profile.hasExtensionInstalled ? (
        <div className="p-3.5 bg-emerald-950/10 border border-emerald-900/20 rounded-xl flex items-center justify-between text-xs font-sans text-left" id="dashboard-ext-active-banner">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg">
              <Puzzle className="h-4 w-4" />
            </div>
            <div>
              <span className="font-semibold text-slate-200">Active Blocker Connected</span>
              <p className="text-[10px] text-slate-500 font-light mt-0.5">Your TradingView order-entry DOM is actively protected against tilt violations.</p>
            </div>
          </div>
          <button 
            id="dashboard-goto-ext-btn-active"
            onClick={() => onNavigateToTab?.('extension')}
            className="px-3 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] text-slate-300 font-medium rounded cursor-pointer flex items-center gap-1 font-sans transition-colors"
          >
            Manage Blocker
          </button>
        </div>
      ) : (
        <div className="p-4 bg-gradient-to-br from-red-950/20 via-[#12161A] to-[#0E1114] border border-red-900/25 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-sans text-left animate-pulse" id="dashboard-ext-install-banner">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-500/10 text-red-400 border border-red-900/20 rounded-xl mt-0.5 shrink-0">
              <Puzzle className="h-5 w-5" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-200">Chrome Extension Active Blocker Not Connected</span>
                <span className="text-[9px] font-mono px-1.5 py-0.2 bg-red-500/10 text-red-400 border border-red-500/20 rounded">Strong Lockout</span>
              </div>
              <p className="text-[11px] text-slate-400 font-light leading-relaxed">
                TiltCheck works best with our Chrome extension companion. It injects directly into TradingView/Brokers to physically freeze your buy and sell buttons when you tilt, giving you a physical barrier to cool down.
              </p>
            </div>
          </div>
          <button 
            id="dashboard-goto-ext-btn"
            onClick={() => onNavigateToTab?.('extension')}
            className="w-full sm:w-auto px-4 py-2 bg-red-500 hover:bg-red-400 text-slate-950 font-bold text-xs rounded-lg cursor-pointer flex items-center justify-center gap-1 shrink-0 font-sans shadow-md shadow-red-950/20 transition-all"
          >
            <span>Install extension companion</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-950" />
          </button>
        </div>
      )}

      {/* Gamified Resilience HUD & Achievements deck */}
      <div className="bg-[#12161A] border border-slate-900 rounded-2xl p-6 text-left grid grid-cols-1 lg:grid-cols-3 gap-6 relative overflow-hidden" id="dashboard-gamified-hud">
        {/* Abstract background graphics to feel gamified but high-end */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

        {/* Level and XP RPG panel */}
        <div className="space-y-4 lg:border-r lg:border-slate-950/40 lg:pr-6" id="hud-level-xp-section">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-red-400" />
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Resilience Level</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex items-center justify-center shrink-0">
              {/* Spinning radial background */}
              <div className="absolute inset-0 rounded-full border border-red-500/20 animate-spin" style={{ animationDuration: '12s' }}></div>
              <div className="h-16 w-16 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center shadow-lg relative">
                <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider">Level</span>
                <span className="text-2xl font-mono font-black text-red-400 -mt-1 leading-none">{profile.level || 1}</span>
              </div>
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-200">
                  {profile.level === 1 ? "Impulsive Apprentice" : 
                   profile.level === 2 ? "Resilient Novice" : 
                   profile.level === 3 ? "Stoic Knight" : 
                   profile.level === 4 ? "Zen Centurion" : "Market Stoic Master"}
                </span>
                <span className="text-[8px] font-mono px-1.5 py-0.2 bg-red-500/10 text-red-400 border border-red-500/20 rounded">Rank {profile.level || 1}</span>
              </div>
              <p className="text-[10px] text-slate-500 font-light font-sans leading-tight">
                {profile.level === 1 && "Next unlock: +1 Blocker Shield charge capacity at Level 2."}
                {profile.level === 2 && "Next unlock: Unlock Zen Stoic theme aesthetics at Level 3."}
                {profile.level === 3 && "Next unlock: Automatic pre-trade volatility shields at Level 4."}
                {profile.level >= 4 && "Absolute peak performance mode achieved. Master level Stoic."}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 font-mono">
            <div className="flex justify-between text-[9px] text-slate-400">
              <span className="flex items-center gap-1 text-[8px] tracking-wider uppercase"><Zap className="h-3 w-3 text-amber-400 fill-current" /> EXP Progress</span>
              <span>{(profile.xp || 120) % 500} / 500 XP</span>
            </div>
            <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-900">
              <div 
                className="h-full bg-gradient-to-r from-red-600 via-red-500 to-amber-500 rounded-full transition-all duration-700"
                style={{ width: `${(((profile.xp || 120) % 500) / 500) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Resilience Shields & Streak multipliers */}
        <div className="space-y-4 lg:border-r lg:border-slate-950/40 lg:px-6 flex flex-col justify-between" id="hud-shields-streak-section">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-400" />
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Active Defenses</span>
            </div>

            <div className="bg-slate-950 rounded-xl p-3 border border-slate-900/60 flex items-center justify-between" id="hud-shield-display">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold block uppercase font-mono">Shield Integrity</span>
                <span className="text-[9px] text-slate-500 block font-sans">Absorbs mistakes & delays lockouts</span>
              </div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: Math.min(5, profile.shields || 1) }).map((_, i) => (
                  <Shield key={i} className="h-4 w-4 fill-emerald-500/20 text-emerald-400 filter drop-shadow-[0_0_2px_rgba(16,185,129,0.4)]" />
                ))}
                {Array.from({ length: 5 - Math.min(5, profile.shields || 1) }).map((_, i) => (
                  <Shield key={i} className="h-4 w-4 text-slate-850" />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs" id="hud-multiplier">
            <div className="flex items-center gap-1.5 font-sans text-[11px] text-slate-400">
              <Flame className="h-4 w-4 text-red-500 fill-current animate-pulse" />
              <span>{profile.streak || 1} Day Discipline Streak</span>
            </div>
            <div className="text-[9px] font-mono px-2 py-0.5 bg-red-950/30 text-red-400 border border-red-500/20 rounded-full font-bold">
              1.2x XP Multiplier Active
            </div>
          </div>
        </div>

        {/* Achievements / Badges Deck */}
        <div className="space-y-3 lg:pl-6" id="hud-achievements-deck">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Psychological Badges</span>
            <span className="text-[9px] text-slate-500 font-mono">{(profile.achievements || []).length} / 6 Unlocked</span>
          </div>

          <div className="grid grid-cols-6 gap-2" id="achievements-badges-grid">
            {[
              { id: 'dawn_sentinel', title: 'Dawn Sentinel', icon: '🌅', desc: 'Completed Morning Readiness Check' },
              { id: 'contract_signed', title: 'Chartered Stoic', icon: '✍️', desc: 'Signed the Risk Contract' },
              { id: 'blocker_connected', title: 'Hard Locked', icon: '🔌', desc: 'Connected the Chrome Blocker extension' },
              { id: 'clean_sheet', title: 'Zero-Tilt Day', icon: '🛡️', desc: 'Completed a session with zero tilt alerts' },
              { id: 'zen_master', title: 'Zen Master', icon: '🧘', desc: 'Achieved an AI Rule Compliance score >= 90%' },
              { id: 'streak_3', title: 'Resilience Pro', icon: '🔥', desc: 'Maintained a 3+ day discipline streak' }
            ].map((ach) => {
              const unlocked = (profile.achievements || []).includes(ach.id);
              return (
                <div 
                  key={ach.id} 
                  className={`group relative h-10 rounded-xl border flex items-center justify-center text-lg cursor-pointer transition-all duration-300 ${
                    unlocked 
                      ? 'bg-gradient-to-b from-slate-900 to-slate-950 border-slate-850 shadow-md shadow-slate-950 text-slate-100' 
                      : 'bg-slate-950/50 border-slate-950 text-slate-700 opacity-40 hover:opacity-60'
                  }`}
                >
                  <span>{ach.icon}</span>
                  
                  {/* Tooltip on Hover */}
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-left hidden group-hover:block z-50 shadow-xl pointer-events-none">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-1 mb-1.5">
                      <span className="text-[10px] font-bold text-slate-200">{ach.title}</span>
                      <span className={`text-[8px] px-1 py-0.2 rounded font-mono uppercase ${unlocked ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-900 text-slate-500'}`}>
                        {unlocked ? 'Unlocked' : 'Locked'}
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-400 font-light font-sans leading-tight">{ach.desc}</p>
                    {unlocked && (
                      <p className="text-[8px] text-red-400 font-mono mt-1">+100 XP Reward Claimed</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[9px] text-slate-500 font-light font-sans mt-1">
            Maintain strict precommitments to level up.
          </p>
        </div>
      </div>

      {/* Hero Visual Area: Today's Mind State & The Psychologist Guidance */}
      <div className="bg-[#12161A] border border-slate-900 rounded-2xl p-8 text-center relative overflow-hidden" id="hero-advisor-panel">
        <div className="absolute top-4 right-4 text-[10px] font-sans text-slate-600 tracking-wide">
          Active Blocker Status
        </div>

        <div className="max-w-xl mx-auto space-y-6" id="advisor-content">
          <span className="text-[11px] font-sans text-slate-500 tracking-wide block">Ready to trade?</span>
          
          {/* Main Hero Number & Dynamic Mind State tag */}
          <div className="space-y-2.5" id="hero-mind-state">
            <div className={`text-6xl font-sans font-bold tracking-tighter ${
              tiltRisk >= 70 ? 'text-rose-500' : tiltRisk >= 40 ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              {100 - tiltRisk}
            </div>
            <span className={`inline-block text-[11px] font-sans px-3.5 py-1 rounded-full tracking-wide font-medium ${
              tiltRisk >= 70 
                ? 'bg-rose-950/30 text-rose-400 border border-rose-900/30' 
                : tiltRisk >= 40 
                ? 'bg-amber-950/30 text-amber-400 border border-amber-900/30' 
                : 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30'
            }`}>
              {tiltRisk >= 70 ? 'Impaired balance' : tiltRisk >= 40 ? 'Tension alert' : 'Ready to trade'}
            </span>
          </div>

          {/* Separation line */}
          <div className="border-t border-slate-950/60 my-6"></div>

          {/* Quick biological summary row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-left font-sans text-xs border-b border-slate-950/40 pb-5" id="hero-vital-indicators">
            <div>
              <span className="text-slate-500 block text-[9px] tracking-wide">State of mind</span>
              <span className={`font-semibold block mt-0.5 ${tiltRisk >= 70 ? 'text-rose-400' : tiltRisk >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {guidance.brainState}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px] tracking-wide">Impulse risk</span>
              <span className="text-slate-200 font-semibold block mt-0.5">{guidance.impulseLevel}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px] tracking-wide">Decision quality</span>
              <span className="text-slate-200 font-semibold block mt-0.5">{guidance.decisionQuality}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px] tracking-wide">Suggested reset</span>
              <span className="text-slate-200 font-semibold block mt-0.5">{guidance.recovery}</span>
            </div>
          </div>

          {/* Critical Advisor Box answering "What should the trader do next?" */}
          <div className={`p-5 rounded-xl border text-left space-y-3 ${guidance.color}`} id="next-action-guidance">
            <div className="flex gap-2.5 items-start">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-semibold tracking-wide">Coach feedback</h3>
                <p className="text-xs font-medium text-slate-200 mt-1">{guidance.title}</p>
                <p className="text-xs text-slate-400 font-light mt-1 leading-relaxed">{guidance.subtitle}</p>
              </div>
            </div>
            
            <div className="pt-3 border-t border-slate-950/30 flex items-center justify-between text-xs" id="guidance-action-link">
              <span className="text-[10px] font-sans text-slate-500">Recommended next action:</span>
              <span className="font-semibold text-slate-200">{guidance.actionText}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Secondary Supporting Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="dashboard-supporting-grid">
        
        {/* Left Card: Psychological Triggers & Dynamic Intervention Logging */}
        <div className="bg-[#12161A] border border-slate-900 rounded-xl p-6 text-left space-y-5" id="psych-controls-card">
          <div className="flex items-center justify-between font-sans" id="psych-card-header">
            <h3 className="text-xs font-semibold tracking-wide text-slate-400">Before your next trade</h3>
            <span className="text-[10px] font-sans text-slate-500">Quick check-in</span>
          </div>

          <p className="text-xs text-slate-400 font-light leading-relaxed">
            Log your state before you take another trade. It takes 2 seconds and helps our blocker protect your capital when you get frustrated.
          </p>

          <div className="grid grid-cols-2 gap-2" id="trigger-state-buttons">
            <button
              id="felt-aligned-btn"
              onClick={() => handlePsychologicalCheckin({ greed: 2, fear: 2, frustration: 1, impulsivity: 1, label: "Calm & Aligned" })}
              className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-900 rounded-lg text-left transition-colors cursor-pointer"
            >
              <div className="text-xs text-slate-200 font-medium">Calm & Aligned</div>
              <span className="text-[9px] text-slate-500 font-sans">Relaxed, following plan</span>
            </button>

            <button
              id="felt-fomo-btn"
              onClick={() => handlePsychologicalCheckin({ greed: 7, fear: 4, frustration: 3, impulsivity: 6, label: "Restless / Chasing FOMO" })}
              className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-900 rounded-lg text-left transition-colors cursor-pointer"
            >
              <div className="text-xs text-slate-200 font-medium">Restless (FOMO)</div>
              <span className="text-[9px] text-slate-500 font-sans">Fear of missing out</span>
            </button>

            <button
              id="felt-frustrated-btn"
              onClick={() => handlePsychologicalCheckin({ greed: 3, fear: 2, frustration: 8, impulsivity: 7, label: "Frustrated / Revenge Urge" })}
              className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-900 rounded-lg text-left transition-colors cursor-pointer"
            >
              <div className="text-xs text-slate-200 font-medium">Frustrated / Revenge</div>
              <span className="text-[9px] text-slate-500 font-sans">Urge to win back losses</span>
            </button>

            <button
              id="felt-fearful-btn"
              onClick={() => handlePsychologicalCheckin({ greed: 1, fear: 8, frustration: 2, impulsivity: 2, label: "Fearful / Hesitant" })}
              className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-900 rounded-lg text-left transition-colors cursor-pointer"
            >
              <div className="text-xs text-slate-200 font-medium">Fearful / Hesitant</div>
              <span className="text-[9px] text-slate-500 font-sans">Afraid of taking a loss</span>
            </button>
          </div>

          <div className="border-t border-slate-950 pt-4 space-y-3" id="log-execution-events">
            <span className="text-[10px] font-sans text-slate-500 block">Simulate trade results</span>
            
            <div className="flex gap-3" id="mock-trade-triggers">
              <button
                id="win-trigger-btn"
                onClick={() => handleLogTrade('win')}
                className="flex-1 py-2.5 bg-emerald-950/20 hover:bg-emerald-950/40 border border-emerald-900/30 text-xs text-emerald-400 font-medium rounded-lg transition-colors cursor-pointer font-sans"
              >
                Log trade win (+$250)
              </button>
              
              <button
                id="loss-trigger-btn"
                onClick={() => handleLogTrade('loss')}
                className="flex-1 py-2.5 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/30 text-xs text-rose-400 font-medium rounded-lg transition-colors cursor-pointer font-sans"
              >
                Log trade loss (-$300)
              </button>
            </div>
          </div>
        </div>

        {/* Right Card: Contract Boundaries & State of Play */}
        <div className="bg-[#12161A] border border-slate-900 rounded-xl p-6 text-left space-y-5" id="contract-monitoring-card">
          <div className="flex items-center justify-between font-sans" id="monitoring-header">
            <h3 className="text-xs font-semibold tracking-wide text-slate-400">Active contract safeguards</h3>
            <Lock className="h-4 w-4 text-slate-600" />
          </div>

          <div className="space-y-4" id="contract-metrics-list">
            
            {/* Drawdown Gauge */}
            <div className="space-y-1.5" id="gauge-pnl">
              <div className="flex justify-between text-xs" id="gauge-pnl-text">
                <span className="text-slate-400">Net draw-down ceiling</span>
                <span className="font-mono text-slate-300">
                  ${Math.max(0, -currentSession.netProfitLoss)} / ${profile.maxDailyLoss}
                </span>
              </div>
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden" id="gauge-pnl-bar-container">
                <div 
                  className={`h-full transition-all duration-300 ${
                    Math.abs(currentSession.netProfitLoss) >= profile.maxDailyLoss ? 'bg-rose-500' : 'bg-[#10B981]'
                  }`}
                  style={{ width: `${Math.min(100, (Math.max(0, -currentSession.netProfitLoss) / profile.maxDailyLoss) * 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Consecutive Losses Gauge */}
            <div className="space-y-1.5" id="gauge-consecutive">
              <div className="flex justify-between text-xs" id="gauge-consecutive-text">
                <span className="text-slate-400">Session losses</span>
                <span className="font-mono text-slate-300">
                  {currentSession.losses} / {profile.maxConsecutiveLosses}
                </span>
              </div>
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden" id="gauge-consecutive-bar-container">
                <div 
                  className="h-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (currentSession.losses / profile.maxConsecutiveLosses) * 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Total session capacity */}
            <div className="space-y-1.5" id="gauge-capacity">
              <div className="flex justify-between text-xs" id="gauge-capacity-text">
                <span className="text-slate-400">Total trade capacity</span>
                <span className="font-mono text-slate-300">
                  {currentSession.totalTrades} / {profile.maxTradesPerSession}
                </span>
              </div>
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden" id="gauge-capacity-bar-container">
                <div 
                  className="h-full bg-slate-800 transition-all duration-300"
                  style={{ width: `${Math.min(100, (currentSession.totalTrades / profile.maxTradesPerSession) * 100)}%` }}
                ></div>
              </div>
            </div>

          </div>

          {/* Quick Stats Panel */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-950 pt-4 text-xs font-mono" id="contract-quick-stats">
            <div>
              <span className="text-slate-500 block text-[9px]">Session net P&L</span>
              <span className={`text-sm font-semibold tracking-wider block mt-0.5 ${currentSession.netProfitLoss >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {currentSession.netProfitLoss >= 0 ? `+$${currentSession.netProfitLoss}` : `-$${Math.abs(currentSession.netProfitLoss)}`}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px]">Total trades</span>
              <span className="text-sm font-semibold text-slate-300 block mt-0.5">{currentSession.totalTrades} logged</span>
            </div>
          </div>
        </div>

      </div>

      {/* Extreme Bottom Actions: Trigger Manual Cooldown & Close Session */}
      <footer className="pt-4 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center gap-4" id="dashboard-footer-actions">
        <div className="text-left" id="footer-contract-timestamp">
          <p className="text-[10px] font-mono text-slate-500">
            {lastActionTimestamp ? `Last trade registered at ${lastActionTimestamp}` : `Awaiting trade logs...`}
          </p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto" id="footer-actions-group">
          <button 
            id="panic-cooldown-btn"
            onClick={triggerManualCooldown}
            className="flex-1 sm:flex-initial px-4 py-2 bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-xs text-red-400 font-medium rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Flame className="h-4 w-4 text-red-400 animate-pulse" /> Force Cooldown
          </button>

          <button 
            id="complete-and-reflect-btn"
            onClick={onCloseSession}
            className="flex-1 sm:flex-initial px-5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-850 text-xs text-slate-300 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Log Notes & Close Session
          </button>
        </div>
      </footer>

    </div>
  );
}
