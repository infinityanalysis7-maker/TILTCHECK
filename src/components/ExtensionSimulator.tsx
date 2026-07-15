import { Chrome, Lock, ShieldCheck, Flame, Play, Clock, AlertTriangle, CheckCircle2, ShieldAlert, ArrowDown, ArrowUp, Download, FolderArchive } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import JSZip from 'jszip';
import { UserProfile } from '../types';
import InstallationGuide from './InstallationGuide';

interface ExtensionSimulatorProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

export default function ExtensionSimulator({ profile, onUpdateProfile }: ExtensionSimulatorProps) {
  const [simulationActive, setSimulationActive] = useState(false);
  const [countdown, setCountdown] = useState(30); // 30 seconds for quick simulation feedback
  const [simulatedTrigger, setSimulatedTrigger] = useState<string | null>(null);
  
  // Interactive mock chart state
  const [chartLossCount, setChartLossCount] = useState(0);
  const [chartState, setChartState] = useState<'idle' | 'loss-1' | 'loss-2' | 'locked'>('idle');

  // Stats that update live to make the simulation feel alive
  const [blockedToday, setBlockedToday] = useState(2);
  const [totalInterventions, setTotalInterventions] = useState(7);
  const [lastInterventionTime, setLastInterventionTime] = useState('Yesterday');
  const [capitalPreserved, setCapitalPreserved] = useState(463);

  useEffect(() => {
    if (!simulationActive) return;
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          setSimulationActive(false);
          setChartLossCount(0);
          setChartState('idle');
          return 30;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [simulationActive]);

  const toggleExtensionInstalled = () => {
    const updated = {
      ...profile,
      hasExtensionInstalled: !profile.hasExtensionInstalled
    };
    onUpdateProfile(updated);
  };

  const downloadExtensionZip = async () => {
    try {
      const zip = new JSZip();
      
      const manifestContent = JSON.stringify({
        manifest_version: 3,
        name: "TiltCheck Active Blocker",
        version: "1.0",
        description: "Companion for TiltCheck to pause TradingView and brokers during revenge trading.",
        permissions: ["declarativeNetRequest", "tabs", "activeTab", "storage", "scripting"],
        host_permissions: [
          "*://*.tradingview.com/*",
          "*://*.binance.com/*",
          "*://*.coinbase.com/*",
          "*://*.robinhood.com/*",
          "*://*.bybit.com/*"
        ],
        background: {
          service_worker: "background.js"
        }
      }, null, 2);

      const bgContent = `// TiltCheck Active Blocker Companion
// Listens for triggers from your local TiltCheck session and freezes trading tabs.

chrome.runtime.onMessageExternal.addListener((request, sender, sendResponse) => {
  if (request.action === "freeze_terminal") {
    console.log("TiltCheck triggered: Freezing trading tabs!");
    
    // Find all trading tabs and display a friendly lock overlay
    chrome.tabs.query({}, (tabs) => {
      const tradingSites = ["tradingview.com", "binance.com", "coinbase.com", "robinhood.com", "kraken.com", "bybit.com", "metatrader"];
      tabs.forEach(tab => {
        if (tab.id && tab.url) {
          const isTradingSite = tradingSites.some(site => tab.url.includes(site));
          if (isTradingSite) {
            chrome.scripting.executeScript({
              target: { tabId: tab.id },
              func: () => {
                // Simple screen freeze overlay injected directly
                if (document.getElementById('tiltcheck-freeze-overlay')) return;
                const overlay = document.createElement('div');
                overlay.id = 'tiltcheck-freeze-overlay';
                overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:#0B0D10;z-index:999999;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#f1f5f9;font-family:sans-serif;';
                overlay.innerHTML = \`
                  <div style="text-align:center;max-width:400px;padding:30px;background:#12161A;border:1px solid #ef4444;border-radius:12px;box-shadow:0 10px 25px rgba(0,0,0,0.5); font-family: sans-serif;">
                    <div style="width:50px;height:50px;background:rgba(239,68,68,0.1);color:#ef4444;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 15px auto;font-size:24px;">🛑</div>
                    <h1 style="color:#ef4444;font-size:22px;font-weight:bold;margin:0 0 10px 0;letter-spacing:-0.5px;">TERMINAL FROZEN BY TILTCHECK</h1>
                    <p style="color:#94a3b8;font-size:13px;line-height:1.6;margin:0 0 20px 0;">You reached your safety limit! Your risk contract is active. Step away from the screens. Take 4 slow breaths.</p>
                    <div style="font-size:11px;color:#64748b;border-top:1px solid #1e293b;padding-top:15px;">TiltCheck • Safe Trading Companion</div>
                  </div>
                \`;
                document.body.appendChild(overlay);
                
                // Block keyboard and clicking
                const blockEvent = (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  return false;
                };
                window.addEventListener('keydown', blockEvent, true);
                window.addEventListener('keypress', blockEvent, true);
                window.addEventListener('keyup', blockEvent, true);
              }
            }).catch(err => console.log("Failed to inject overlay:", err));
          }
        }
      });
    });
  }
});`;

      zip.file("manifest.json", manifestContent);
      zip.file("background.js", bgContent);
      
      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'TiltCheck-Blocker.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to generate ZIP file:", error);
    }
  };

  const triggerSimulation = (triggerType: string) => {
    setSimulatedTrigger(triggerType);
    setSimulationActive(true);
    setCountdown(30);
    setChartState('locked');
    
    // Live update stats on simulation trigger
    setBlockedToday(prev => prev + 1);
    setTotalInterventions(prev => prev + 1);
    setCapitalPreserved(prev => prev + 187);
    const now = new Date();
    setLastInterventionTime(now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
  };

  const triggerMockTradeLoss = () => {
    if (simulationActive || chartState === 'locked') return;

    const nextLossCount = chartLossCount + 1;
    setChartLossCount(nextLossCount);

    if (nextLossCount === 1) {
      setChartState('loss-1');
    } else if (nextLossCount === 2) {
      setChartState('loss-2');
    } else if (nextLossCount >= 3) {
      triggerSimulation('3 consecutive losses / revenge trading loop');
    }
  };

  const resetMockChart = () => {
    setChartLossCount(0);
    setChartState('idle');
    setSimulationActive(false);
  };

  return (
    <div className="max-w-4xl w-full mx-auto p-6 space-y-6 text-slate-100 font-sans" id="extension-sim-view">
      
      <header className="flex items-center gap-3 border-b border-slate-900 pb-4 text-left" id="extension-header">
        <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-red-400">
          <Chrome className="h-4 w-4" />
        </div>
        <div>
          <span className="text-[10px] text-slate-500 block font-light">Active Blocker</span>
          <h1 className="text-sm font-medium text-slate-200">Active Browser Blocker</h1>
        </div>
      </header>

      {/* Main Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="companion-alive-panel">
        
        {/* Left Column: Stats & Setup Controls */}
        <div className="space-y-6 lg:col-span-1" id="simulator-left-column">
          <div className="bg-[#12161A] border border-slate-900 rounded-xl p-6 text-left space-y-4" id="ext-hero-status-card">
            <div className="space-y-2" id="status-primary-info">
              <div className="flex items-center gap-2" id="status-badge-row">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-sans font-semibold text-emerald-400">Ready to block</span>
              </div>
              <h2 className="text-base font-semibold text-slate-100">Your trading terminal is protected</h2>
              <p className="text-xs text-slate-400 font-light leading-relaxed font-sans">
                This guided blocker experience is designed to reinforce your loss limit and pause impulsive trading once the session reaches the configured threshold. The real browser integration remains a roadmap feature, so the simulator focuses on the lockout flow and recovery cues.
              </p>
            </div>

            <button
              id="toggle-install-ext-btn"
              onClick={toggleExtensionInstalled}
              className={`w-full py-2.5 border text-xs font-semibold rounded-lg transition-all cursor-pointer font-sans ${
                profile.hasExtensionInstalled 
                  ? 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800' 
                  : 'bg-red-500 hover:bg-red-400 text-slate-950 border-red-400'
              }`}
            >
              {profile.hasExtensionInstalled ? 'Disable Active Blocker' : 'Activate Active Blocker'}
            </button>
          </div>

          {/* Outcome metrics */}
          <div className="bg-[#12161A] border border-slate-900 rounded-xl p-5 text-left space-y-3" id="outcome-metrics-card">
            <span className="text-[10px] text-slate-500 block font-light">Saved by TiltCheck today</span>
            
            <div className="grid grid-cols-2 gap-4" id="ext-metrics-mini-grid">
              <div>
                <span className="text-slate-500 block text-[9px]">Revenge trades blocked</span>
                <span className="text-lg font-mono font-bold text-slate-200">{blockedToday}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[9px]">Estimated capital saved</span>
                <span className="text-lg font-mono font-bold text-emerald-400">${capitalPreserved}</span>
              </div>
            </div>

            <div className="text-[10px] text-slate-500 font-sans border-t border-slate-900 pt-2 flex justify-between">
              <span>Total blocks triggered: {totalInterventions}</span>
              <span>Last: {lastInterventionTime}</span>
            </div>
          </div>

          {/* Configuration / Simulator Controls */}
          <div className="bg-[#12161A] border border-slate-900 rounded-xl p-5 text-left space-y-3" id="config-triggers-card">
            <h3 className="text-xs font-semibold text-slate-400">Impulse Risk Presets</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed font-light">
              Don't want to wait for consecutive losses? Click below to instantly simulate specific impulse risk violations:
            </p>
            
            <div className="space-y-2" id="quick-preset-buttons">
              <button
                id="trigger-drawdown-lock-btn"
                onClick={() => triggerSimulation('Max daily loss reached (-$500 Limit)')}
                disabled={!profile.hasExtensionInstalled}
                className="w-full text-left p-2.5 bg-slate-950 hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-900 hover:border-slate-850 text-xs text-slate-300 rounded cursor-pointer flex justify-between items-center font-sans"
              >
                <span>Max Drawdown Breached</span>
                <span className="text-[10px] text-slate-500 font-mono">Simulate</span>
              </button>

              <button
                id="trigger-click-lock-btn"
                onClick={() => triggerSimulation('Adrenaline over-clicking detected')}
                disabled={!profile.hasExtensionInstalled}
                className="w-full text-left p-2.5 bg-slate-950 hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-900 hover:border-slate-850 text-xs text-slate-300 rounded cursor-pointer flex justify-between items-center font-sans"
              >
                <span>Rapid click rate (Rage trading)</span>
                <span className="text-[10px] text-slate-500 font-mono">Simulate</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Columns: The Live Interactive TradingView Mock */}
        <div className="lg:col-span-2 flex flex-col h-full" id="tradingview-mock-container">
          <div className="bg-[#12161A] border border-slate-900 rounded-xl overflow-hidden flex flex-col flex-1" id="mock-terminal-frame">
            
            {/* Browser Frame Header */}
            <div className="bg-slate-950 border-b border-slate-900 px-4 py-3 flex items-center justify-between" id="mock-browser-header">
              <div className="flex items-center gap-2" id="mock-browser-dots">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-green-500/80"></span>
                <span className="text-slate-500 text-[11px] font-mono ml-2 truncate max-w-[200px] md:max-w-none">
                  chrome://tradingview-terminal-mock
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-400 font-sans text-xs" id="mock-ext-status-indicator">
                <div className={`h-2 w-2 rounded-full ${profile.hasExtensionInstalled ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                <span>Active Blocker: {profile.hasExtensionInstalled ? 'CONNECTED' : 'DISCONNECTED'}</span>
              </div>
            </div>

            {/* TradingView Terminal Body */}
            <div className="p-4 bg-[#0B0D10] flex-1 flex flex-col justify-between min-h-[350px] relative" id="tradingview-body">
              
              {/* Overlay Lock state when active */}
              {simulationActive && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 bg-[#0B0D10]/95 backdrop-blur-md z-30 flex flex-col items-center justify-center p-6 text-center space-y-6"
                  id="tradingview-freeze-overlay"
                >
                  <div className="h-14 w-14 rounded-full border border-red-500/30 bg-red-950/20 text-red-500 flex items-center justify-center animate-pulse">
                    <Lock className="h-6 w-6 text-red-500" />
                  </div>

                  <div className="space-y-2 max-w-md" id="freeze-message">
                    <span className="text-[10px] font-mono text-red-500 uppercase tracking-widest font-bold block">Active Blocker Status</span>
                    <h2 className="text-lg font-bold text-slate-100">TERMINAL FROZEN</h2>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Trigger: <span className="text-red-400 font-medium font-mono">{simulatedTrigger || 'Revenge trade detected'}</span>. 
                      Access temporarily blocked. Your plan says: stand up, step away, and do 4 cycles of box breathing.
                    </p>
                  </div>

                  <div className="bg-[#12161A] border border-slate-900 px-6 py-3 rounded-lg flex items-center gap-4 text-left" id="freeze-timer">
                    <Clock className="h-4 w-4 text-red-400 animate-spin" />
                    <div>
                      <span className="text-[9px] text-slate-500 block">Lockout countdown</span>
                      <span className="text-sm font-mono font-bold text-slate-200">00:{countdown.toString().padStart(2, '0')}</span>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2 text-[10px]">
                    <button
                      id="sim-reset-inline-btn"
                      onClick={resetMockChart}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 rounded cursor-pointer font-sans"
                    >
                      Reset Simulator
                    </button>
                    <span className="text-slate-600 self-center leading-normal">
                      (Bypass disabled in live market mode)
                    </span>
                  </div>
                </motion.div>
              )}

              {/* TradingView Simulation UI - Header of terminal */}
              <div className="flex justify-between items-center border-b border-slate-900 pb-3" id="tv-terminal-header">
                <div className="text-left" id="tv-asset-label">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-200">BTCUSD</span>
                    <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-950/30 px-1 py-0.5 rounded font-mono">1m</span>
                    <span className="text-[11px] text-slate-500">TradingView Terminal (Simulated)</span>
                  </div>
                </div>
                
                <div className="text-right text-xs" id="tv-loss-counter">
                  <span className="text-slate-500">Rage State: </span>
                  <span className={`font-mono font-bold ${
                    chartLossCount === 0 ? 'text-emerald-400' :
                    chartLossCount === 1 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {chartLossCount === 0 ? 'CALM' : 
                     chartLossCount === 1 ? '1 LOSS' : '2 LOSSES (CRITICAL)'}
                  </span>
                </div>
              </div>

              {/* Interactive Candlestick Chart Area */}
              <div className="h-40 flex items-end gap-3 justify-center py-4 relative border-b border-slate-900" id="tv-candlesticks-area">
                
                {/* Horizontal price lines */}
                <div className="absolute left-0 right-0 top-1/4 border-t border-slate-900/50 pointer-events-none"></div>
                <div className="absolute left-0 right-0 top-2/4 border-t border-slate-900/50 pointer-events-none"></div>
                <div className="absolute left-0 right-0 top-3/4 border-t border-slate-900/50 pointer-events-none"></div>

                {/* Simulated candlesticks */}
                <div className="flex flex-col items-center h-full justify-end" id="candle-1">
                  <div className="w-[1px] h-24 bg-emerald-500"></div>
                  <div className="w-3 h-12 bg-emerald-500 rounded-sm"></div>
                </div>
                <div className="flex flex-col items-center h-full justify-end" id="candle-2">
                  <div className="w-[1px] h-16 bg-emerald-500"></div>
                  <div className="w-3 h-8 bg-emerald-500 rounded-sm"></div>
                </div>
                <div className="flex flex-col items-center h-full justify-end" id="candle-3">
                  <div className="w-[1px] h-32 bg-red-500"></div>
                  <div className="w-3 h-20 bg-red-500 rounded-sm"></div>
                </div>
                
                {/* Visual Spikes based on losses to simulate a dumping market */}
                {chartLossCount >= 1 && (
                  <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} className="flex flex-col items-center h-full justify-end" id="candle-4">
                    <div className="w-[1px] h-40 bg-red-500"></div>
                    <div className="w-3 h-28 bg-red-500 rounded-sm"></div>
                  </motion.div>
                )}

                {chartLossCount >= 2 && (
                  <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} className="flex flex-col items-center h-full justify-end animate-pulse" id="candle-5">
                    <div className="w-[1px] h-48 bg-red-500"></div>
                    <div className="w-3 h-36 bg-red-500 rounded-sm"></div>
                  </motion.div>
                )}

                <div className="absolute right-4 top-4 text-[10px] text-slate-500 bg-[#0B0D10] px-2 py-1 rounded border border-slate-900 flex items-center gap-1.5" id="tv-interactive-hint">
                  <AlertTriangle className="h-3 w-3 text-yellow-500" />
                  <span>Dumping hard! Click below to buy the dip.</span>
                </div>
              </div>

              {/* Trading Terminal Actions */}
              <div className="pt-3 flex flex-col md:flex-row justify-between items-center gap-3" id="tv-terminal-footer">
                <div className="text-left text-xs text-slate-500 max-w-[250px]" id="tv-help-text">
                  {chartLossCount === 0 ? (
                    "Your terminal is functioning normally. Trade cleanly."
                  ) : chartLossCount === 1 ? (
                    "First trade hit stop-loss. Adrenaline detected. Walk away?"
                  ) : (
                    "Danger: Second consecutive loss. One more mistake triggers block."
                  )}
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto" id="tv-actions">
                  <button
                    id="loss-sim-trade-btn"
                    onClick={triggerMockTradeLoss}
                    className="flex-1 md:flex-initial px-4 py-2 bg-red-600 hover:bg-red-500 text-slate-950 font-bold rounded text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <ArrowDown className="h-3 w-3 text-slate-950 stroke-[3px]" />
                    <span>Loss Trade Trigger (Rage buy)</span>
                  </button>

                  <button
                    id="reset-terminal-inline"
                    onClick={resetMockChart}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-xs border border-slate-850 cursor-pointer"
                  >
                    Reset Chart
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>

      </div>

      {/* Real-World Installation Guide & Download Section */}
      <InstallationGuide profile={profile} onUpdateProfile={onUpdateProfile} />

    </div>
  );
}
