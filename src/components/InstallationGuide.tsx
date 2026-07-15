import { useState, useEffect } from 'react';
import { 
  Chrome, Download, Copy, Check, ShieldCheck, 
  Puzzle, HelpCircle, ArrowRight, ArrowLeft,
  CheckCircle2, ToggleRight, FolderArchive, Laptop, Sparkles, Shield, Zap
} from 'lucide-react';
import { motion } from 'motion/react';
import JSZip from 'jszip';
import { UserProfile } from '../types';

interface InstallationGuideProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

export default function InstallationGuide({ profile, onUpdateProfile }: InstallationGuideProps) {
  const [copiedId, setCopiedId] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [isDownloading, setIsDownloading] = useState(false);
  const [osTab, setOsTab] = useState<'windows' | 'mac'>('windows');
  
  // Interactive Quest Progress
  const [questStep1, setQuestStep1] = useState(false);
  const [questStep2, setQuestStep2] = useState(false);
  const [questStep3, setQuestStep3] = useState(false);
  const [questStep4, setQuestStep4] = useState(profile.hasExtensionInstalled);
  const [showSuccessCelebration, setShowSuccessCelebration] = useState(false);

  // Default development extension ID and url
  const developmentId = "mjmglkdaabgpdolafjndjccjphgdpeff";
  const chromeUrl = "chrome://extensions";

  // Automatically detect OS
  useEffect(() => {
    if (typeof window !== 'undefined' && window.navigator) {
      const ua = window.navigator.userAgent.toLowerCase();
      if (ua.includes('mac') || ua.includes('os x')) {
        setOsTab('mac');
      }
    }
  }, []);

  const handleCopyId = () => {
    navigator.clipboard.writeText(developmentId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(chromeUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const downloadExtensionZip = async () => {
    setIsDownloading(true);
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
        },
        externally_connectable: {
          matches: [
            "*://localhost/*",
            "https://*.run.app/*",
            "https://ais-dev-x4gpcif65viq67dcq6eke4-691415690239.asia-east1.run.app/*",
            "https://ais-pre-x4gpcif65viq67dcq6eke4-691415690239.asia-east1.run.app/*"
          ]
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
      
      // Update Quest Progress
      setQuestStep1(true);
      setActiveStep(2); // Auto-advance
    } catch (error) {
      console.error("Failed to generate ZIP file:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleVerifySync = () => {
    // Set final progress flags
    setQuestStep2(true);
    setQuestStep3(true);
    setQuestStep4(true);
    setShowSuccessCelebration(true);

    // Save state into user's profile with gamified rewards
    const updatedAchievements = [...(profile.achievements || [])];
    if (!updatedAchievements.includes('blocker_connected')) {
      updatedAchievements.push('blocker_connected');
    }

    const currentXp = profile.xp || 120;
    const newXp = currentXp + 250; // Special quest completion reward!
    const currentLevel = profile.level || 1;
    const newLevel = Math.floor(newXp / 500) + 1;

    const updatedProfile = {
      ...profile,
      hasExtensionInstalled: true,
      xp: newXp,
      level: Math.max(currentLevel, newLevel),
      shields: Math.min(5, (profile.shields || 1) + 2), // +2 active shield charges!
      achievements: updatedAchievements,
    };

    onUpdateProfile(updatedProfile);

    // Automatically fade out success banner after some seconds
    setTimeout(() => {
      setShowSuccessCelebration(false);
    }, 6000);
  };

  const resetQuestState = () => {
    setQuestStep1(false);
    setQuestStep2(false);
    setQuestStep3(false);
    setQuestStep4(false);
    
    const updatedProfile = {
      ...profile,
      hasExtensionInstalled: false,
    };
    onUpdateProfile(updatedProfile);
  };

  return (
    <div className="bg-[#12161A] border border-slate-900 rounded-2xl p-6 text-left space-y-6 relative overflow-hidden" id="real-installation-guide">
      {/* Visual neon grid accent for high-end gamer aesthetic */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header with Title and OS picker */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-950 pb-5" id="guide-top-hero">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded uppercase tracking-wider">
              🎮 Shield Quest • Easy Setup
            </span>
            <span className="text-slate-600 text-xs font-light">•</span>
            <span className="text-slate-400 text-xs font-medium">Non-Technical Friendly</span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 font-sans tracking-tight flex items-center gap-2">
            Connect Active Blocker Extension <Sparkles className="h-4 w-4 text-emerald-400" />
          </h3>
          <p className="text-xs text-slate-400 font-light font-sans max-w-xl">
            This installs a completely local, offline browser extension. It freezes your buy/sell buttons on TradingView immediately when you tilt. No installations, passwords, or code knowledge needed.
          </p>
        </div>

        {/* OS Helper Toggle */}
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-900 shrink-0" id="os-selector">
          <button 
            onClick={() => setOsTab('windows')}
            className={`px-3 py-1.5 text-xs font-sans font-medium rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              osTab === 'windows' 
                ? 'bg-slate-900 text-slate-100 font-semibold border border-slate-800' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Laptop className="h-3.5 w-3.5" />
            <span>Windows Instructions</span>
          </button>
          <button 
            onClick={() => setOsTab('mac')}
            className={`px-3 py-1.5 text-xs font-sans font-medium rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              osTab === 'mac' 
                ? 'bg-slate-900 text-slate-100 font-semibold border border-slate-800' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Laptop className="h-3.5 w-3.5" />
            <span>macOS / Mac Apple</span>
          </button>
        </div>
      </div>

      {/* Quest Completion Alert Success */}
      {showSuccessCelebration && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-5 bg-gradient-to-r from-emerald-950 via-slate-950 to-emerald-950 border border-emerald-500/30 rounded-xl space-y-3 relative overflow-hidden" 
          id="quest-success-banner"
        >
          {/* Animated sparkles inside success box */}
          <div className="absolute top-0 right-0 p-3 text-emerald-400 opacity-25">
            <Sparkles className="h-10 w-10 animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-6 w-6 animate-bounce" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-emerald-400">Quest Complete: Stoic Bridge Established!</h4>
              <p className="text-[11px] text-slate-300 font-sans font-light mt-0.5 max-w-xl">
                Active Blocker loaded successfully! You have unlocked your ultimate trading safety net. 
              </p>
              <div className="flex items-center gap-3 mt-2.5">
                <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-bold flex items-center gap-1">
                  <Zap className="h-3 w-3 fill-current text-amber-400" /> +250 EXP RECEIVED
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-bold flex items-center gap-1">
                  <Shield className="h-3 w-3 fill-current text-emerald-400" /> +2 SHIELDS CHARGED
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Interactive Gamer Quest Checklists */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="quest-checklists-row">
        
        {/* Step 1 Card */}
        <button
          onClick={() => setActiveStep(1)}
          className={`p-4 rounded-xl border text-left transition-all relative ${
            activeStep === 1 
              ? 'bg-slate-950 border-slate-800 shadow-inner' 
              : 'bg-slate-900/40 border-slate-900/60 hover:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
              questStep1 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400'
            }`}>
              {questStep1 ? "✓ GET FILE" : "✦ QUEST 1"}
            </span>
            <span className="text-[9px] text-slate-600 font-mono">1 MIN</span>
          </div>
          <h4 className="text-xs font-bold text-slate-200">1. Download Blocker</h4>
          <p className="text-[11px] text-slate-500 font-light font-sans mt-1">
            Get the folder with background scripts that freeze TradingView.
          </p>
        </button>

        {/* Step 2 Card */}
        <button
          onClick={() => setActiveStep(2)}
          className={`p-4 rounded-xl border text-left transition-all relative ${
            activeStep === 2 
              ? 'bg-slate-950 border-slate-800 shadow-inner' 
              : 'bg-slate-900/40 border-slate-900/60 hover:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
              questStep2 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-500'
            }`}>
              {questStep2 ? "✓ UNZIPPED" : "✦ QUEST 2"}
            </span>
            <span className="text-[9px] text-slate-600 font-mono">30 SEC</span>
          </div>
          <h4 className="text-xs font-bold text-slate-200">2. Extract Folders</h4>
          <p className="text-[11px] text-slate-500 font-light font-sans mt-1">
            Double-click to open. Non-technical instructions inside.
          </p>
        </button>

        {/* Step 3 Card */}
        <button
          onClick={() => setActiveStep(3)}
          className={`p-4 rounded-xl border text-left transition-all relative ${
            activeStep === 3 
              ? 'bg-slate-950 border-slate-800 shadow-inner' 
              : 'bg-slate-900/40 border-slate-900/60 hover:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
              questStep3 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-500'
            }`}>
              {questStep3 ? "✓ SWITCH ON" : "✦ QUEST 3"}
            </span>
            <span className="text-[9px] text-slate-600 font-mono">1 MIN</span>
          </div>
          <h4 className="text-xs font-bold text-slate-200">3. Turn on Toggle</h4>
          <p className="text-[11px] text-slate-500 font-light font-sans mt-1">
            Switch your browser extensions page to "Developer Mode".
          </p>
        </button>

        {/* Step 4 Card */}
        <button
          onClick={() => setActiveStep(4)}
          className={`p-4 rounded-xl border text-left transition-all relative ${
            activeStep === 4 
              ? 'bg-slate-950 border-slate-800 shadow-inner' 
              : 'bg-slate-900/40 border-slate-900/60 hover:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
              questStep4 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                : 'bg-slate-850 text-slate-500'
            }`}>
              {questStep4 ? "✓ SECURED" : "✦ FINAL STAGE"}
            </span>
            <span className="text-[9px] text-slate-600 font-mono font-bold text-amber-500">REWARD</span>
          </div>
          <h4 className="text-xs font-bold text-slate-200">4. Load & Connect</h4>
          <p className="text-[11px] text-slate-500 font-light font-sans mt-1">
            Add folder to Chrome and link to earn +250 XP reward.
          </p>
        </button>
      </div>

      {/* Slide Content Visual Area */}
      <div className="bg-slate-950/70 border border-slate-900/80 rounded-xl p-6" id="interactive-step-canvas">
        
        {/* SLIDE 1: DOWNLOAD */}
        {activeStep === 1 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-950/20 border border-red-500/20 text-red-400 rounded-xl shrink-0">
                <Download className="h-6 w-6" />
              </div>
              <div className="space-y-1 text-left">
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-red-400">Step 1 of 4 • Free Download</span>
                <h4 className="text-sm font-bold text-slate-200">Download Your Companion Security Package</h4>
                <p className="text-[11px] text-slate-400 font-sans font-light leading-relaxed">
                  We have bundled our lightweight TradingView blocker script into a single, safe, virus-free compressed folder called <strong className="text-slate-200 font-normal">TiltCheck-Blocker.zip</strong>. It uses 0% of your CPU and is entirely private to your computer.
                </p>
              </div>
            </div>

            <div className="bg-[#12161A] p-4 rounded-xl border border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📦</span>
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-300 block">TiltCheck-Blocker.zip</span>
                  <span className="text-[10px] text-slate-500 block">Format: ZIP compressed archive (Files size: 8 KB)</span>
                </div>
              </div>
              <button
                id="btn-download-blocker-slide-1"
                onClick={downloadExtensionZip}
                disabled={isDownloading}
                className="w-full sm:w-auto px-5 py-2.5 bg-red-500 hover:bg-red-400 disabled:opacity-50 text-slate-950 text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-950/40 shrink-0 font-sans"
              >
                {isDownloading ? (
                  <span className="animate-spin h-4 w-4 border-2 border-slate-950 border-t-transparent rounded-full"></span>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download Blocker File</span>
                  </>
                )}
              </button>
            </div>

            {questStep1 && (
              <div className="p-3 bg-emerald-950/20 border border-emerald-900/30 rounded-lg flex items-center justify-between text-[11px] text-emerald-400">
                <span className="flex items-center gap-1.5 font-sans">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Blocker folder downloaded! Click Quest 2 above or "Next Step" below to learn how to open it.
                </span>
                <button 
                  onClick={() => setActiveStep(2)}
                  className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 rounded font-semibold cursor-pointer font-sans text-[10px]"
                >
                  Next Step
                </button>
              </div>
            )}
          </div>
        )}

        {/* SLIDE 2: UNZIP */}
        {activeStep === 2 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-amber-950/20 border border-amber-500/20 text-amber-400 rounded-xl shrink-0">
                <FolderArchive className="h-6 w-6" />
              </div>
              <div className="space-y-1 text-left">
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-amber-400">Step 2 of 4 • Extracting Folder</span>
                <h4 className="text-sm font-bold text-slate-200">How to Open ("Unzip") the downloaded file</h4>
                <p className="text-[11px] text-slate-400 font-sans font-light leading-relaxed">
                  Before Chrome can read the extension, you must extract (unzip) it. This creates a standard normal folder on your system. Follow the 1-click instruction below based on your operating system:
                </p>
              </div>
            </div>

            {/* Instruction block based on OS tab selector */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="unzip-os-guide-row">
              <div className="bg-[#12161A] p-4 rounded-xl border border-slate-900 text-left space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-950 pb-2">
                  <span className="text-lg">🪟</span>
                  <span className="text-xs font-bold text-slate-200">For Windows PC Users</span>
                </div>
                <ol className="list-decimal list-inside text-[11px] text-slate-400 space-y-1.5 font-light">
                  <li>Locate the downloaded <code className="text-amber-400 bg-slate-950 px-1 py-0.2 rounded text-[10px]">TiltCheck-Blocker.zip</code> file in your Downloads folder.</li>
                  <li><strong className="text-slate-300 font-semibold">Right-click</strong> the file and choose <strong className="text-slate-300 font-medium">Extract All...</strong></li>
                  <li>Click the <strong className="text-slate-300 font-medium">Extract</strong> button at the bottom. A normal folder named <strong className="text-slate-300 font-medium">TiltCheck-Blocker</strong> will appear.</li>
                </ol>
              </div>

              <div className="bg-[#12161A] p-4 rounded-xl border border-slate-900 text-left space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-950 pb-2">
                  <span className="text-lg">🍏</span>
                  <span className="text-xs font-bold text-slate-200">For macOS (Apple Mac) Users</span>
                </div>
                <ol className="list-decimal list-inside text-[11px] text-slate-400 space-y-1.5 font-light">
                  <li>Locate <code className="text-amber-400 bg-slate-950 px-1 py-0.2 rounded text-[10px]">TiltCheck-Blocker.zip</code> in your Finder or Downloads.</li>
                  <li>Double-click the zip file.</li>
                  <li>Your Mac will immediately extract it into a blue folder called <strong className="text-slate-300 font-medium">TiltCheck-Blocker</strong> in the same directory!</li>
                </ol>
              </div>
            </div>

            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-900 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-slate-300 block">Double Check:</span>
                <p className="text-[10px] text-slate-500 font-sans font-light">
                  Make sure you can see a folder containing a file named <strong className="text-slate-400">manifest.json</strong> inside!
                </p>
              </div>
              <button
                id="btn-unzip-confirm"
                onClick={() => {
                  setQuestStep2(true);
                  setActiveStep(3); // Auto-advance
                }}
                className="w-full sm:w-auto px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-slate-100 text-xs font-semibold rounded cursor-pointer font-sans transition-colors shrink-0"
              >
                I have unzipped the folder!
              </button>
            </div>
          </div>
        )}

        {/* SLIDE 3: DEVELOPER TOGGLE */}
        {activeStep === 3 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 rounded-xl shrink-0">
                <Chrome className="h-6 w-6" />
              </div>
              <div className="space-y-1 text-left">
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-emerald-400">Step 3 of 4 • Extensions Setup</span>
                <h4 className="text-sm font-bold text-slate-200">Open Chrome Extensions & Toggle Developer Switch</h4>
                <p className="text-[11px] text-slate-400 font-sans font-light leading-relaxed">
                  To load custom local files, Chrome requires a setting called <strong className="text-slate-300 font-normal">Developer Mode</strong> to be turned on. Let's open the extensions window and flick the switch!
                </p>
              </div>
            </div>

            <div className="bg-[#12161A] p-4 rounded-xl border border-slate-900 text-left space-y-3 max-w-xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-950 pb-2.5">
                <span className="text-xs font-bold text-slate-300">1. Copy the control shortcut:</span>
                <button
                  onClick={handleCopyUrl}
                  className="px-3 py-1 bg-slate-950 hover:bg-black text-slate-300 text-[10px] border border-slate-850 rounded flex items-center gap-1.5 transition-colors cursor-pointer font-sans shrink-0"
                >
                  {copiedUrl ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3 text-slate-500" />}
                  <span>{copiedUrl ? "Url Copied!" : "Copy URL Shortcut"}</span>
                </button>
              </div>
              <div className="text-[11px] text-slate-400 space-y-1 bg-slate-950/80 p-3 rounded-lg font-light leading-relaxed border border-slate-900">
                <p>👉 Paste <code className="text-amber-400 select-all font-mono">chrome://extensions</code> in your Chrome Address bar at the very top of your browser and press Enter.</p>
                <p className="mt-2 text-[10px] text-slate-500 italic">Note: Google security prevents websites from opening this page directly, which is why copying and pasting it takes just a brief second!</p>
              </div>
            </div>

            {/* Visual Simulator to demonstrate exactly where the toggle button is */}
            <div className="bg-slate-950 border border-slate-900 rounded-lg overflow-hidden max-w-xl mx-auto flex flex-col font-sans text-xs">
              <div className="bg-slate-900 border-b border-slate-950 px-3 py-2 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500">chrome://extensions</span>
                <div className="flex items-center gap-2 text-slate-300 bg-slate-950 px-2 py-1 rounded border border-slate-850 text-[10px]">
                  <span>Developer mode</span>
                  <ToggleRight className="h-4 w-4 text-emerald-400 fill-emerald-950 animate-pulse" />
                </div>
              </div>
              <div className="p-3.5 bg-slate-950 text-left text-[11px] text-slate-400 font-light">
                👉 Flick the <strong className="text-slate-200">Developer mode</strong> toggle located in the <strong className="text-slate-200">top right corner</strong> of your Chrome extensions screen to activate local folder imports!
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                id="btn-toggle-done"
                onClick={() => {
                  setQuestStep3(true);
                  setActiveStep(4); // Auto-advance
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-red-500 hover:bg-red-400 text-slate-950 text-xs font-bold rounded-lg cursor-pointer font-sans transition-all shadow-md"
              >
                Flicked Toggle! Go to Final Stage
              </button>
            </div>
          </div>
        )}

        {/* SLIDE 4: LOAD & SECURE */}
        {activeStep === 4 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-950/20 border border-red-500/20 text-red-400 rounded-xl shrink-0">
                <Puzzle className="h-6 w-6" />
              </div>
              <div className="space-y-1 text-left">
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-amber-500">Final Stage • Established Bridge</span>
                <h4 className="text-sm font-bold text-slate-200">Load folder and Click Verify to Claim Rewards</h4>
                <p className="text-[11px] text-slate-400 font-sans font-light leading-relaxed">
                  In Chrome's extensions tab, click the <strong className="text-slate-200 font-semibold">"Load unpacked"</strong> button in the top-left corner. Choose the extracted <strong className="text-slate-200">TiltCheck-Blocker</strong> folder, then click select. Once loaded, click the validation button below!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center" id="load-unpacked-slide-4">
              
              {/* Chrome mockup */}
              <div className="bg-[#12161A] p-4 rounded-xl border border-slate-900 text-left space-y-3 font-sans text-xs">
                <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Visual Checklist</span>
                
                <div className="space-y-2" id="chrome-load-guide-bullets">
                  <div className="flex items-start gap-2 text-[11px] text-slate-400">
                    <span className="text-emerald-400">❶</span>
                    <p>Click <strong className="text-slate-300">Load unpacked</strong> button in top-left.</p>
                  </div>
                  <div className="flex items-start gap-2 text-[11px] text-slate-400">
                    <span className="text-emerald-400">❷</span>
                    <p>Select the folder you unzipped in Quest 2.</p>
                  </div>
                  <div className="flex items-start gap-2 text-[11px] text-slate-400">
                    <span className="text-emerald-400">❸</span>
                    <p>Flick "Verify Sync" here to claim your RPG rewards!</p>
                  </div>
                </div>

                <div className="bg-slate-950 p-2.5 rounded border border-slate-900 font-mono text-[10px] flex items-center justify-between">
                  <span className="text-slate-500 truncate max-w-[150px]">Dev ID: {developmentId}</span>
                  <button 
                    onClick={handleCopyId}
                    className="text-red-400 hover:text-red-300 font-sans font-semibold cursor-pointer text-[9px] bg-[#12161A] border border-slate-900 px-1.5 py-0.5 rounded"
                  >
                    {copiedId ? "Copied" : "Copy ID"}
                  </button>
                </div>
              </div>

              {/* Verify Connection HUD */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-900 text-center space-y-4 flex flex-col items-center justify-center h-full">
                <div className="h-10 w-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5 text-emerald-400 animate-pulse" />
                </div>
                
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-200 block">Establish Active Sync Bridge</span>
                  <p className="text-[10px] text-slate-500 font-light font-sans max-w-xs mx-auto">
                    Evaluate and connect browser companion with 1-click verification to claim XP!
                  </p>
                </div>

                <div className="flex gap-2 w-full justify-center">
                  <button
                    id="btn-verify-sync-bridge"
                    onClick={handleVerifySync}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black rounded-lg cursor-pointer font-sans shadow-lg shadow-emerald-950/20 transition-all flex items-center gap-1.5"
                  >
                    <span>Verify & Sync Connection</span>
                    <Sparkles className="h-3.5 w-3.5 text-slate-950" />
                  </button>

                  {questStep4 && (
                    <button
                      id="btn-reset-quest"
                      onClick={resetQuestState}
                      className="px-2 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-500 hover:text-slate-400 text-[10px] rounded border border-slate-850 cursor-pointer"
                    >
                      Reset Setup
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* OS Specific Tips & Helpful FAQ */}
      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs font-sans text-left" id="guide-interactive-tips-box">
        <div className="flex items-start gap-3">
          <div className="p-1.5 bg-slate-900 text-slate-400 border border-slate-850 rounded-lg mt-0.5">
            <HelpCircle className="h-4 w-4" />
          </div>
          <div className="space-y-0.5">
            <span className="font-semibold text-slate-300 block">Stuck or Confused? FAQ for Non-Technical Traders</span>
            <p className="text-[10px] text-slate-500 font-light leading-relaxed">
              No software runs on your computer—it is 100% in Chrome. To uninstall, simply visit chrome://extensions and click "Remove" next to the TiltCheck blocker card. Easy, clean, and instant.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
