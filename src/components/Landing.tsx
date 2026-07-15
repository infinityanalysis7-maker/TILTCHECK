import { ShieldAlert, Zap, Lock, BrainCircuit, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import logo from '../assets/images/tiltcheck_logo_1784117276166.jpg';

interface LandingProps {
  onStart: () => void;
}

export default function Landing({ onStart }: LandingProps) {
  const [demoLossCount, setDemoLossCount] = useState(0);
  const [demoTiltState, setDemoTiltState] = useState<'calm' | 'frustrated' | 'intervened'>('calm');

  const triggerDemoTrade = () => {
    if (demoTiltState === 'intervened') return;
    
    const nextCount = demoLossCount + 1;
    setDemoLossCount(nextCount);
    
    if (nextCount === 1) {
      setDemoTiltState('calm');
    } else if (nextCount === 2) {
      setDemoTiltState('frustrated');
    } else if (nextCount >= 3) {
      setDemoTiltState('intervened');
    }
  };

  const resetDemo = () => {
    setDemoLossCount(0);
    setDemoTiltState('calm');
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-slate-100 flex flex-col justify-between font-sans selection:bg-slate-800 selection:text-white" id="landing-page">
      {/* Header */}
      <header className="max-w-7xl w-full mx-auto px-6 py-8 flex items-center justify-between border-b border-slate-900" id="landing-header">
        <div className="flex items-center gap-3" id="logo-container">
          <img 
            src={logo} 
            alt="TiltCheck Logo" 
            className="h-9 w-9 rounded-lg object-cover shadow-md shadow-red-950/30 border border-slate-800" 
            referrerPolicy="no-referrer"
            id="logo-img-header"
          />
          <span className="text-base font-semibold tracking-wide text-slate-200">TiltCheck</span>
        </div>
        
        <div className="flex items-center gap-4 text-xs" id="header-actions">
          <span className="font-mono text-slate-500">v1.0.0-PRO</span>
          <button 
            id="start-btn-header"
            onClick={onStart} 
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg transition-all text-slate-300 font-medium cursor-pointer"
          >
            Launch app
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 md:py-20 flex flex-col lg:flex-row gap-16 items-center" id="landing-main">
        <div className="flex-1 space-y-8 text-left" id="hero-content">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-950 border border-slate-900 rounded-full text-slate-400 font-sans text-[10px]" id="badge-operating-system">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
            Stop blowing accounts to revenge trading
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.1] text-slate-100" id="hero-title">
            Most traders don't lose because of strategy. <br />
            <span className="bg-gradient-to-r from-red-400 via-rose-400 to-slate-200 bg-clip-text text-transparent">They lose because they ignore their own rules.</span>
          </h1>

          <p className="text-sm md:text-base text-slate-400 max-w-lg leading-relaxed font-light" id="hero-description">
            TiltCheck is a browser extension that instantly freezes TradingView and your broker the second you start overtrading or chasing losses. We stop the bleeding when you can't.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4 text-xs" id="hero-cta">
            <button 
              id="cta-launch"
              onClick={onStart}
              className="px-6 py-3.5 bg-slate-100 hover:bg-white text-slate-950 font-medium rounded-lg transition-all shadow-lg flex items-center justify-center gap-2 group cursor-pointer font-semibold"
            >
              Start using TiltCheck
              <Play className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 text-slate-950 fill-current" />
            </button>
            <a 
              href="#interactive-demo"
              className="px-6 py-3.5 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-900 hover:border-slate-800 rounded-lg transition-all text-center flex items-center justify-center"
            >
              Simulate lockout
            </a>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-950" id="hero-stats">
            <div>
              <div className="text-lg font-mono font-medium text-red-400">3 losses</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-sans">Enforces absolute lock</div>
            </div>
            <div>
              <div className="text-lg font-mono font-medium text-emerald-400">$187</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-sans">Avg. loss saved per tilt</div>
            </div>
            <div>
              <div className="text-lg font-mono font-medium text-slate-300">100% Private</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-sans">Your logs stay local</div>
            </div>
          </div>
        </div>

        {/* Interactive Demo Simulator on Landing */}
        <div className="flex-1 w-full max-w-md lg:max-w-none" id="interactive-demo">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full bg-[#12161A] border border-slate-900 rounded-xl p-6 shadow-2xl relative overflow-hidden"
            id="demo-container"
          >
            {/* Top Bar simulating a browser frame or device header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-900 mb-6" id="demo-top-bar">
              <div className="flex items-center gap-2" id="demo-dots">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-green-500/80"></span>
              </div>
              <div className="text-[10px] text-slate-500 tracking-wider font-sans" id="demo-title">
                TiltCheck Extension Simulator
              </div>
              <span className="text-[10px] text-emerald-500 bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-900/30 font-sans font-medium">
                Active & Monitoring
              </span>
            </div>

            {/* Display State */}
            {demoTiltState === 'calm' && (
              <div className="space-y-4 py-4 text-left" id="demo-state-calm">
                <div className="h-10 flex items-center justify-between px-4 bg-slate-950/60 rounded-lg border border-slate-900" id="demo-calm-banner">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Impulse Risk: Low
                  </div>
                  <span className="text-xs font-mono text-slate-500">Losses: 0/3</span>
                </div>
                <p className="text-xs text-slate-400 font-light leading-relaxed font-sans">
                  You are aligned with your daily plan. Focus is clear, sizing is stable, rule compliance is optimal.
                </p>
              </div>
            )}

            {demoTiltState === 'frustrated' && (
              <div className="space-y-4 py-4 text-left" id="demo-state-frustrated">
                <div className="h-10 flex items-center justify-between px-4 bg-amber-950/20 rounded-lg border border-amber-900/30 text-amber-300" id="demo-frustrated-banner">
                  <div className="flex items-center gap-2 text-xs">
                    <ShieldAlert className="h-4 w-4 animate-pulse text-amber-500" />
                    Impulse Risk: Elevated (Warning)
                  </div>
                  <span className="text-xs font-mono font-medium">Losses: 2/3</span>
                </div>
                <p className="text-xs text-slate-400 font-light leading-relaxed font-sans">
                  Two rapid consecutive losses logged. Heart rate simulation shows elevated clicking/typing speed. TiltCheck is warning you to stand up before you click "Buy" again.
                </p>
              </div>
            )}

            {demoTiltState === 'intervened' && (
              <motion.div 
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="py-4 space-y-4 text-left" 
                id="demo-state-intervened"
              >
                <div className="p-4 bg-red-950/25 rounded-lg border border-red-900/40 text-red-400 animate-pulse" id="demo-intervened-banner">
                  <div className="flex items-start gap-3">
                    <Lock className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-semibold">Trading terminal frozen</h4>
                      <p className="text-xs text-red-300/80 font-light mt-1 font-sans leading-relaxed">
                        Loss threshold crossed. Broker and Charting access has been locked out for 5 minutes to prevent revenge trades.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-slate-950 rounded-lg border border-slate-900 text-center space-y-3" id="cooldown-cta-demo">
                  <p className="text-xs text-slate-400 font-sans font-light">
                    You committed in your daily contract to step away and complete 4 cycles of box breathing. Let's reset your physiology.
                  </p>
                  <button 
                    id="cooldown-demo-btn"
                    onClick={onStart}
                    className="w-full py-2 bg-slate-100 text-slate-950 hover:bg-white text-xs font-sans rounded font-medium transition-colors cursor-pointer"
                  >
                    Enter Cooldown Room
                  </button>
                </div>
              </motion.div>
            )}

            {/* Simulating Trade Logs */}
            <div className="space-y-2 mt-4 text-left" id="demo-trade-logs">
              <div className="text-[10px] text-slate-500 font-sans tracking-wide">Live Activity Log</div>
              <div className="bg-slate-950/60 rounded-lg p-3 border border-slate-900 space-y-1.5 font-mono text-[11px]" id="demo-logs-inner">
                {demoLossCount >= 1 ? (
                  <div className="text-red-400/90 flex justify-between" id="log-1">
                    <span>• Trade 1: NASDAQ Stop-loss Hit (Impatient entry)</span>
                    <span>-$240</span>
                  </div>
                ) : (
                  <div className="text-slate-600 italic" id="log-empty-1">Awaiting trade event...</div>
                )}
                
                {demoLossCount >= 2 && (
                  <div className="text-red-400/90 flex justify-between" id="log-2">
                    <span>• Trade 2: NASDAQ Stop-loss Hit (Revenge re-entry)</span>
                    <span>-$350</span>
                  </div>
                )}

                {demoLossCount >= 3 && (
                  <div className="text-rose-500 flex justify-between font-bold" id="log-3">
                    <span>⚠️ EMERGENCY LOCKOUT TRIGGERED</span>
                    <span>LOCKED</span>
                  </div>
                )}
              </div>
            </div>

            {/* Simulator Actions */}
            <div className="mt-6 pt-4 border-t border-slate-900 flex gap-3" id="demo-actions">
              {demoTiltState !== 'intervened' ? (
                <button
                  id="simulate-loss-btn"
                  onClick={triggerDemoTrade}
                  className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs rounded text-slate-200 transition-all cursor-pointer font-sans"
                >
                  Simulate Stop-Loss Hit
                </button>
              ) : (
                <button
                  id="reset-simulator-btn"
                  onClick={resetDemo}
                  className="flex-1 py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-900 text-xs rounded text-slate-400 transition-all cursor-pointer font-sans"
                >
                  Reset Simulator
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </main>

      {/* Trust & Features Banner */}
      <section className="bg-slate-950 border-t border-slate-900 py-16 px-6" id="features-section">
        <div className="max-w-7xl w-full mx-auto" id="features-inner">
          <div className="text-center max-w-xl mx-auto mb-16" id="features-header">
            <h2 className="text-xl font-semibold tracking-tight text-slate-200">How TiltCheck protects you</h2>
            <p className="text-sm text-slate-500 font-light mt-2 font-sans">
              No generic analytics. TiltCheck enforces rules in real time, when you're too emotional to do it yourself.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8" id="features-grid">
            <div className="bg-[#12161A] border border-slate-900 p-6 rounded-xl space-y-4 text-left" id="feature-1">
              <div className="h-10 w-10 bg-slate-900 rounded-lg flex items-center justify-center border border-slate-800 text-slate-300" id="f-icon-1">
                <BrainCircuit className="h-5 w-5 text-red-400" />
              </div>
              <h3 className="text-sm font-medium text-slate-200">The Pre-Open Contract</h3>
              <p className="text-xs text-slate-400 font-light leading-relaxed font-sans">
                Set your daily limits before market open. Lock in your max loss while your brain is still calm.
              </p>
            </div>

            <div className="bg-[#12161A] border border-slate-900 p-6 rounded-xl space-y-4 text-left" id="feature-2">
              <div className="h-10 w-10 bg-slate-900 rounded-lg flex items-center justify-center border border-slate-800 text-slate-300" id="f-icon-2">
                <ShieldAlert className="h-5 w-5 text-red-400" />
              </div>
              <h3 className="text-sm font-medium text-slate-200">The Desktop Speed Bump</h3>
              <p className="text-xs text-slate-400 font-light leading-relaxed font-sans">
                Our companion browser extension instantly freezes your TradingView tabs when rules are breached.
              </p>
            </div>

            <div className="bg-[#12161A] border border-slate-900 p-6 rounded-xl space-y-4 text-left" id="feature-3">
              <div className="h-10 w-10 bg-slate-900 rounded-lg flex items-center justify-center border border-slate-800 text-slate-300" id="f-icon-3">
                <Zap className="h-5 w-5 text-red-400" />
              </div>
              <h3 className="text-sm font-medium text-slate-200">Somatic Reset (Cooldown)</h3>
              <p className="text-xs text-slate-400 font-light leading-relaxed font-sans">
                Box breathing cycles to actively drop your adrenaline and physical stress in under 3 minutes.
              </p>
            </div>

            <div className="bg-[#12161A] border border-slate-900 p-6 rounded-xl space-y-4 text-left" id="feature-4">
              <div className="h-10 w-10 bg-slate-900 rounded-lg flex items-center justify-center border border-slate-800 text-slate-300" id="f-icon-4">
                <Lock className="h-5 w-5 text-red-400" />
              </div>
              <h3 className="text-sm font-medium text-slate-200">100% Private Ledger</h3>
              <p className="text-xs text-slate-400 font-light leading-relaxed font-sans">
                All logs stay in your browser. Your trading habits, rules, and metrics remain strictly private.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto px-6 py-8 border-t border-slate-950 flex flex-col md:flex-row justify-between items-center text-[11px] text-slate-500 gap-4" id="landing-footer">
        <div id="footer-copyright">
          © 2026 TiltCheck. Built for traders who want to preserve their capital.
        </div>
        <div className="flex gap-6" id="footer-links">
          <a href="#" className="hover:text-slate-300">Privacy Protocol</a>
          <a href="#" className="hover:text-slate-300">Rules Framework</a>
          <a href="#" className="hover:text-slate-300">Discipline Science</a>
        </div>
      </footer>
    </div>
  );
}
