import { useState, useEffect } from 'react';
import { 
  Activity, Calendar, FileText, Chrome, ShieldAlert, Sparkles, 
  Flame, Lock, Settings, LogOut, CheckCircle, BrainCircuit, Play, Compass, Shield, Award, Zap
} from 'lucide-react';
import { motion } from 'motion/react';

import logo from './assets/images/tiltcheck_logo_1784117276166.jpg';

// Import Types
import { UserProfile, SessionLog, MorningCheck } from './types';

// Import Components
import Landing from './components/Landing';
import Onboarding from './components/Onboarding';
import RiskContract from './components/RiskContract';
import MorningReadiness from './components/MorningReadiness';
import Dashboard from './components/Dashboard';
import FocusMode from './components/FocusMode';
import CooldownRoom from './components/CooldownRoom';
import ReflectionRoom from './components/ReflectionRoom';
import DisciplineAnalytics from './components/DisciplineAnalytics';
import Journal from './components/Journal';
import ExtensionSimulator from './components/ExtensionSimulator';
import ResearchBrief from './components/ResearchBrief';
import { shouldTriggerHardLock } from './utils/sessionLogic';

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [pastSessions, setPastSessions] = useState<SessionLog[]>([]);
  const [currentSession, setCurrentSession] = useState<SessionLog | null>(null);
  const [morningCheck, setMorningCheck] = useState<MorningCheck | null>(null);
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'dashboard' | 'journal' | 'analytics' | 'extension' | 'reflection' | 'research'>('dashboard');
  const [isFocusModeActive, setIsFocusModeActive] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('tiltcheck_profile');
    const savedPast = localStorage.getItem('tiltcheck_past_sessions');
    const savedCurrent = localStorage.getItem('tiltcheck_current_session');
    const savedMorning = localStorage.getItem('tiltcheck_morning_check');

    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);
      if (parsed.xp === undefined) parsed.xp = 120;
      if (parsed.level === undefined) parsed.level = 1;
      if (parsed.streak === undefined) parsed.streak = 1;
      if (parsed.shields === undefined) parsed.shields = parsed.hasExtensionInstalled ? 3 : 1;
      if (parsed.achievements === undefined) parsed.achievements = parsed.hasExtensionInstalled ? ['blocker_connected'] : [];
      setProfile(parsed);
    }
    if (savedPast) setPastSessions(JSON.parse(savedPast));
    if (savedCurrent) setCurrentSession(JSON.parse(savedCurrent));
    if (savedMorning) setMorningCheck(JSON.parse(savedMorning));
  }, []);

  // Save changes to localStorage helper
  const saveProfile = (updated: UserProfile) => {
    setProfile(updated);
    localStorage.setItem('tiltcheck_profile', JSON.stringify(updated));
  };

  const handleStartGuestOS = () => {
    // Starts guest onboarding flow
    const initialProfile: UserProfile = {
      name: '',
      isGuest: true,
      onboarded: false,
      primaryPersona: 'Revenge',
      maxDailyLoss: 500,
      maxConsecutiveLosses: 3,
      maxTradesPerSession: 5,
      contractSigned: false,
      hasExtensionInstalled: false,
    };
    setProfile(initialProfile);
  };

  const handleOnboardingComplete = (newProfile: UserProfile) => {
    saveProfile(newProfile);
  };

  const handleContractSigned = (signedProfile: UserProfile) => {
    saveProfile(signedProfile);
  };

  const handleMorningCheckComplete = (check: MorningCheck, adjustedLossLimit: number) => {
    setMorningCheck(check);
    localStorage.setItem('tiltcheck_morning_check', JSON.stringify(check));

    // Initialize Active Trading Session
    const initialSession: SessionLog = {
      id: Math.random().toString(),
      startTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      status: 'active',
      initialReadinessScore: check.readinessScore,
      contractRules: [
        `Do not exceed $${adjustedLossLimit} maximum drawdown.`,
        `Lock session after ${profile?.maxConsecutiveLosses || 3} consecutive losses.`,
        `Do not exceed ${profile?.maxTradesPerSession || 5} trades.`
      ],
      totalTrades: 0,
      wins: 0,
      losses: 0,
      netProfitLoss: 0,
      emotionalChecks: [],
      cooldownTriggered: false,
      cooldownCount: 0
    };

    setCurrentSession(initialSession);
    localStorage.setItem('tiltcheck_current_session', JSON.stringify(initialSession));
    setActiveTab('dashboard');
  };

  const updateCurrentSession = (updatedSession: SessionLog) => {
    setCurrentSession(updatedSession);
    localStorage.setItem('tiltcheck_current_session', JSON.stringify(updatedSession));
  };

  const handleTriggerCooldown = () => {
    if (!currentSession) return;
    const updated = {
      ...currentSession,
      status: 'cooldown' as const,
      cooldownTriggered: true,
    };
    updateCurrentSession(updated);
    setIsFocusModeActive(false);
  };

  const handleSaveSessionLog = (completedSession: SessionLog) => {
    const updatedPast = [completedSession, ...pastSessions];
    setPastSessions(updatedPast);
    localStorage.setItem('tiltcheck_past_sessions', JSON.stringify(updatedPast));

    const nextSessionState = {
      ...completedSession,
      status: 'completed' as const,
      endTime: completedSession.endTime || new Date().toLocaleTimeString('en-US')
    };

    setCurrentSession(nextSessionState);
    localStorage.setItem('tiltcheck_current_session', JSON.stringify(nextSessionState));

    setActiveTab('dashboard');
  };

  const handleFinishedCooldown = () => {
    if (!currentSession) return;
    // Advance state to reflection view
    const updated = {
      ...currentSession,
      status: 'cooldown' as const // keep cooldown flag but trigger screen redirect
    };
    updateCurrentSession(updated);
    setActiveTab('reflection');
  };

  const handleCloseSession = () => {
    setActiveTab('reflection');
  };

  const handleClearJournal = () => {
    setPastSessions([]);
    localStorage.removeItem('tiltcheck_past_sessions');
  };

  const handleResetApp = () => {
    setProfile(null);
    setCurrentSession(null);
    setMorningCheck(null);
    setPastSessions([]);
    localStorage.clear();
  };

  // Rendering Routing Hierarchy based on User Onboarding / Signed Status
  if (!profile) {
    return <Landing onStart={handleStartGuestOS} />;
  }

  if (!profile.onboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (!profile.contractSigned) {
    return <RiskContract profile={profile} onSign={handleContractSigned} />;
  }

  if (!currentSession && !morningCheck) {
    return <MorningReadiness profile={profile} onSubmit={handleMorningCheckComplete} />;
  }

  // Active Session Cooldown Lock Override
  if (currentSession && currentSession.status === 'cooldown' && activeTab !== 'reflection') {
    return (
      <CooldownRoom 
        profile={profile} 
        currentSession={currentSession} 
        onFinishedCooldown={handleFinishedCooldown} 
      />
    );
  }

  // Active Immersive Focus Mode Fullscreen Override
  if (isFocusModeActive && currentSession) {
    return (
      <FocusMode 
        profile={profile} 
        currentSession={currentSession} 
        onExit={() => setIsFocusModeActive(false)} 
        onTriggerCooldown={handleTriggerCooldown}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0D10] text-slate-100 flex font-sans" id="applet-main-layout">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-[#0E1114] border-r border-slate-900 flex flex-col justify-between p-6 shrink-0" id="applet-sidebar">
        
        <div className="space-y-8" id="sidebar-top">
          {/* Logo Badge */}
          <div className="flex items-center gap-3" id="sidebar-logo">
            <img 
              src={logo} 
              alt="TiltCheck Logo" 
              className="h-7 w-7 rounded-lg object-cover border border-slate-800" 
              referrerPolicy="no-referrer"
              id="sidebar-logo-img"
            />
            <span className="font-sans text-sm font-semibold tracking-wide text-slate-200">TiltCheck</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5" id="sidebar-nav">
            <button
              id="nav-btn-dashboard"
              onClick={() => setActiveTab('dashboard')}
              disabled={activeTab === 'reflection'}
              className={`w-full px-3 py-2.5 rounded-lg text-xs font-mono flex items-center gap-3 transition-colors text-left cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-slate-900 text-slate-100 font-medium' 
                  : 'text-slate-500 hover:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
            >
              <Activity className="h-4 w-4 shrink-0" />
              <span>Active Workspace</span>
            </button>

            <button
              id="nav-btn-journal"
              onClick={() => setActiveTab('journal')}
              disabled={activeTab === 'reflection'}
              className={`w-full px-3 py-2.5 rounded-lg text-xs font-mono flex items-center gap-3 transition-colors text-left cursor-pointer ${
                activeTab === 'journal' 
                  ? 'bg-slate-900 text-slate-100 font-medium' 
                  : 'text-slate-500 hover:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
            >
              <Calendar className="h-4 w-4 shrink-0" />
              <span>Session Ledger</span>
            </button>

            <button
              id="nav-btn-analytics"
              onClick={() => setActiveTab('analytics')}
              disabled={activeTab === 'reflection'}
              className={`w-full px-3 py-2.5 rounded-lg text-xs font-mono flex items-center gap-3 transition-colors text-left cursor-pointer ${
                activeTab === 'analytics' 
                  ? 'bg-slate-900 text-slate-100 font-medium' 
                  : 'text-slate-500 hover:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>Discipline Patterns</span>
            </button>

            <button
              id="nav-btn-extension"
              onClick={() => setActiveTab('extension')}
              disabled={activeTab === 'reflection'}
              className={`w-full px-3 py-2.5 rounded-lg text-xs font-mono flex items-center gap-3 transition-colors text-left cursor-pointer ${
                activeTab === 'extension' 
                  ? 'bg-slate-900 text-slate-100 font-medium' 
                  : 'text-slate-500 hover:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
            >
              <Chrome className="h-4 w-4 shrink-0" />
              <span>Active Blocker</span>
            </button>

            <button
              id="nav-btn-research"
              onClick={() => setActiveTab('research')}
              disabled={activeTab === 'reflection'}
              className={`w-full px-3 py-2.5 rounded-lg text-xs font-mono flex items-center gap-3 transition-colors text-left cursor-pointer ${
                activeTab === 'research' 
                  ? 'bg-slate-900 text-slate-100 font-medium' 
                  : 'text-slate-500 hover:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
            >
              <Compass className="h-4 w-4 shrink-0 text-red-400 animate-pulse" />
              <span className="text-red-300 font-semibold">Roadmap</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer details */}
        <div className="space-y-4" id="sidebar-bottom">
          <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-900 text-left font-sans space-y-3" id="sidebar-profile-box">
            <div className="flex items-center justify-between font-sans" id="sidebar-user-header">
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block truncate max-w-[110px]">
                {profile.name}
              </span>
              <div className="flex items-center gap-1 bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold" id="sidebar-streak">
                <Flame className="h-3 w-3 text-red-500 fill-current animate-pulse" />
                <span>{profile.streak || 1}D STREAK</span>
              </div>
            </div>

            {/* Level and Rank Badge */}
            <div className="flex items-center gap-2" id="sidebar-level-badge">
              <div className="h-8 w-8 rounded-lg bg-[#12161A] border border-slate-850 flex items-center justify-center font-mono font-black text-xs text-red-400 shadow-inner">
                {profile.level || 1}
              </div>
              <div className="space-y-0.5" id="sidebar-rank-text">
                <span className="text-[8px] text-slate-500 font-medium uppercase tracking-wider block">Resilience Rank</span>
                <span className="text-[11px] font-bold text-slate-200 block truncate leading-none">
                  {profile.level === 1 ? "Impulsive Apprentice" : 
                   profile.level === 2 ? "Resilient Novice" : 
                   profile.level === 3 ? "Stoic Knight" : 
                   profile.level === 4 ? "Zen Centurion" : "Market Stoic Master"}
                </span>
              </div>
            </div>

            {/* Micro XP Progress Bar */}
            <div className="space-y-1 font-mono" id="sidebar-xp-bar">
              <div className="flex justify-between text-[8px] text-slate-500">
                <span>XP PROGRESS</span>
                <span>{(profile.xp || 120) % 500} / 500 XP</span>
              </div>
              <div className="h-1 w-full bg-[#12161A] rounded-full overflow-hidden border border-slate-900">
                <div 
                  className="h-full bg-gradient-to-r from-red-500 to-red-400 rounded-full transition-all duration-500"
                  style={{ width: `${(((profile.xp || 120) % 500) / 500) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Shield Charges */}
            <div className="flex items-center justify-between border-t border-slate-900/50 pt-2 text-[9px]" id="sidebar-shields">
              <span className="text-slate-500 font-medium uppercase">Active Shields</span>
              <div className="flex items-center gap-0.5 text-emerald-400">
                {Array.from({ length: Math.min(5, profile.shields || 1) }).map((_, i) => (
                  <Shield key={i} className="h-3 w-3 fill-emerald-500/20 text-emerald-400 filter drop-shadow-[0_0_1px_rgba(16,185,129,0.3)]" />
                ))}
                {Array.from({ length: 5 - Math.min(5, profile.shields || 1) }).map((_, i) => (
                  <Shield key={i} className="h-3 w-3 text-slate-800" />
                ))}
              </div>
            </div>
          </div>

          <button
            id="reset-app-btn"
            onClick={handleResetApp}
            className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-900 hover:border-red-950/40 text-[10px] font-mono text-slate-500 hover:text-red-400 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Terminate profile
          </button>
        </div>

      </aside>

      {/* Main Workspace Frame */}
      <main className="flex-1 bg-[#0B0D10] overflow-y-auto flex flex-col justify-start" id="applet-body-frame">
        {activeTab === 'dashboard' && currentSession && (
          <Dashboard 
            profile={profile}
            morningCheck={morningCheck}
            currentSession={currentSession}
            onUpdateSession={updateCurrentSession}
            onTriggerCooldown={handleTriggerCooldown}
            onEnterFocusMode={() => setIsFocusModeActive(true)}
            onCloseSession={handleCloseSession}
            onNavigateToTab={setActiveTab}
          />
        )}

        {activeTab === 'journal' && (
          <Journal pastSessions={pastSessions} onClearJournal={handleClearJournal} />
        )}

        {activeTab === 'analytics' && (
          <DisciplineAnalytics profile={profile} pastSessions={pastSessions} />
        )}

        {activeTab === 'extension' && (
          <ExtensionSimulator profile={profile} onUpdateProfile={saveProfile} />
        )}

        {activeTab === 'reflection' && currentSession && (
          <ReflectionRoom 
            currentSession={currentSession} 
            morningCheck={morningCheck} 
            onSaveSession={handleSaveSessionLog} 
          />
        )}

        {activeTab === 'research' && (
          <ResearchBrief />
        )}
      </main>

    </div>
  );
}
