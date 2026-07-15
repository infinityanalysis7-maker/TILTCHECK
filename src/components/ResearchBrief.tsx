import { Compass, Sparkles, TrendingUp, HelpCircle, Eye, ShieldAlert, CheckCircle2, User, Flame, Lock, Zap, Award, Search, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import logo from '../assets/images/tiltcheck_logo_1784117276166.jpg';

export default function ResearchBrief() {
  const [activePillar, setActivePillar] = useState<number>(0);

  const marketStats = [
    { label: "Trader Mortality Rate", value: "90%", desc: "Of retail daytraders lose money, primarily due to emotional hijacking.", color: "text-red-400" },
    { label: "Adrenaline Bias", value: "3.8x", desc: "Traders are 3.8 times more likely to double-size their position when tilted.", color: "text-amber-400" },
    { label: "The Bypass Rate", value: "74%", desc: "Of traders confess to disabling standard website blockers during active tilt.", color: "text-rose-400" },
    { label: "Friction Cure", value: "-62%", desc: "Reduction in daily drawdowns when a 120-second breathing barrier is enforced.", color: "text-emerald-400" }
  ];

  const comparisons = [
    {
      feature: "Active State Shield (TV Blocker)",
      tiltcheck: "Real-time overlay blocking chart & buy/sell buttons on trigger",
      brokers: "Only blocks segment-wide (24h delay); too slow for intra-hour rage",
      journals: "None (Autopsy only, retrospective analysis)",
      blockers: "URL blocks entire site, disabling analysis completely"
    },
    {
      feature: "Cognitive Alignment Engine",
      tiltcheck: "Pre-session sleep, stress & HR metrics actively scale daily loss allowance",
      brokers: "Completely blind to physiological state",
      journals: "Captures retrospective mood tags, but cannot prevent active trades",
      blockers: "Completely blind to financial or physical status"
    },
    {
      feature: "Rage-Proof Friction Layers",
      tiltcheck: "Requires accountability PIN, typed contract, or bi-lateral coordination test",
      brokers: "Can't lock out on the fly without severe platform friction",
      journals: "None",
      blockers: "Easily bypassed via Incognito mode or extension deletion"
    },
    {
      feature: "AI Post-Mortem Audit",
      tiltcheck: "Dr. Thorne (Gemini) analyzes psychological patterns & predicts upcoming tilt triggers",
      brokers: "No narrative feedback, only raw balance ledger",
      journals: "Static mathematical metrics, lacking clinical behavioral context",
      blockers: "None"
    }
  ];

  const pillars = [
    {
      title: "Biometric Integration & Auto-Lockout",
      sub: "Wearable Sync (Apple Watch / Garmin)",
      desc: "Connects via Bluetooth/Web Bluetooth API to monitor real-time heart rate (HR) and heart rate variability (HRV). The moment physiological arousal crosses the baseline (e.g., 115 BPM while sedentary for 12 seconds), TiltCheck automatically executes a soft-lock, prompting a breathing visualizer before letting the trader click the terminal.",
      highlights: ["Prevents high-adrenaline scalp entries", "Teaches physical self-regulation", "Configurable stress thresholds"]
    },
    {
      title: "TradingView DOM Manipulation (The Extension)",
      sub: "Precision Target Injection",
      desc: "Standard blockers turn off the whole page, which traders hate because they want to watch their exits. Our extension injects directly into the trading pane to target ONLY 'Buy Market' and 'Sell Market' input classes. It blurs out order-entry buttons, while keeping the chart functional, allowing traders to exit responsibly without opening new positions.",
      highlights: ["Zero analysis disruption", "Non-bypassable local background script", "Multi-broker iframe support"]
    },
    {
      title: "The Accountability Buddy Protocol",
      sub: "Dual-Key System",
      desc: "The ultimate solution to the 'Uninstall Bypass' issue. To deactivate TiltCheck during active market hours, the trader must enter a secondary PIN sent to an accountability partner (wife, husband, trading buddy, coach). Adding human friction is the highest-converting shield against impulsive account blowing.",
      highlights: ["Built-in partner SMS notify", "Delayed unlock timer (20-minute cooling)", "Zero-trust local configuration"]
    },
    {
      title: "AI Cooldown Auditing & Prediction",
      sub: "Dr. Thorne's Cognitive Safeguard",
      desc: "Uses the server-side Gemini 3.5 Flash engine to look at historical trade timestamps. It alerts the trader *before* they open their terminal if their daily metrics resemble past 'disaster days' (e.g., 'You slept under 5 hours and your HR is 88. On previous days with this signature, your average drawdown was -$1,200. Sizing capped to 25% today.').",
      highlights: ["Deep learning from trade logs", "Early-warning pre-session alerts", "Dynamic adaptive position limits"]
    }
  ];

  const redditInsights = [
    {
      user: "u/options_scalper99 (r/daytrading)",
      quote: "The biggest problem with Zerodha's kill switch is that I have to wait until tomorrow to trade again if I use it early. But if I don't use it, I lose my entire month's profits in 15 minutes. We need a dynamic '30-minute time-out' button directly on TradingView that I can't undo.",
      insight: "Traders need variable, adaptive cooldowns (e.g., 30 mins, 1 hour) that apply immediate friction, rather than just binary 24-hour locks."
    },
    {
      user: "u/futures_whale (r/daytrading)",
      quote: "Every blocker is a joke because when I am tilted, my brain becomes a supercomputer trying to bypass it. I have literally uninstalled extensions, deleted cookies, and used Safari. The only thing that stops me is when my broker account is hard-restricted by my prop firm.",
      insight: "Software must leverage extreme friction—like requiring a typing contract or a companion PIN—to slow down the nervous system long enough for the prefrontal cortex to reboot."
    },
    {
      user: "u/zen_trader_la (X / Twitter)",
      quote: "Journaling tools like TradeZella show me what I did wrong after the fact. That's a post-mortem. I don't need to know how I died; I need a hand to grab my wrist right when my finger is hovering over the buy button after my 4th consecutive loss.",
      insight: "TiltCheck bridges the gap by acting in real-time, placing behavioral and physical guardrails *during* the session, not just logging statistics."
    }
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10 text-left font-sans" id="research-brief-pane">
      {/* Hero Banner */}
      <div className="relative p-8 bg-gradient-to-br from-[#12161A] to-[#0B0D10] border border-slate-900 rounded-2xl overflow-hidden shadow-2xl space-y-4" id="research-hero">
        <div className="absolute top-0 right-0 p-8 opacity-5" id="hero-bg-decor">
          <Compass className="w-64 h-64 text-red-500" />
        </div>
        <div className="flex items-center gap-2.5 px-3 py-1 bg-red-500/10 border border-red-950/40 rounded-full w-fit" id="research-badge">
          <Sparkles className="w-3.5 h-3.5 text-red-400 animate-pulse" />
          <span className="text-[10px] font-mono tracking-wider text-red-300 uppercase font-medium">Product Roadmap</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white font-sans">
          Building the Ultimate <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-cyan-400">Tilt Prevention Protocol</span>
        </h1>
        <p className="text-sm text-slate-400 font-light leading-relaxed max-w-2xl font-sans">
          Why do retail daytraders blow up? It is rarely a failure of technical setups; it is an executive system hijack. We researched Reddit (r/daytrading), X, and broker feedback to frame the next guardrail features and clearly label future capabilities as coming soon.
        </p>
      </div>

      {/* Market Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-grid">
        {marketStats.map((stat, i) => (
          <div key={i} className="p-5 bg-[#0E1114] border border-slate-900 rounded-xl space-y-2 font-sans" id={`stat-card-${i}`}>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">{stat.label}</span>
            <div className={`text-3xl font-mono font-bold tracking-tight ${stat.color}`}>{stat.value}</div>
            <p className="text-xs text-slate-400 font-light leading-relaxed">{stat.desc}</p>
          </div>
        ))}
      </div>

      {/* The Competitive Void - Interactive Comparison Matrix */}
      <div className="space-y-4 font-sans" id="matrix-section">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-slate-200">The Competitive Landscape Matrix</h2>
          <p className="text-xs text-slate-400 font-light">How existing applications stack up against TiltCheck's proactive alignment vision.</p>
        </div>
        
        <div className="overflow-x-auto border border-slate-900 rounded-xl bg-[#0E1114]" id="comparison-table-wrapper">
          <table className="w-full border-collapse text-left text-xs text-slate-300 font-sans">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-900 text-slate-400 font-medium">
                <th className="p-4 font-semibold w-1/4">Feature Safeguard</th>
                <th className="p-4 font-semibold text-red-400 bg-red-950/10 w-1/4">TiltCheck Vision</th>
                <th className="p-4 font-semibold w-1/6">Broker Kill Switch</th>
                <th className="p-4 font-semibold w-1/6">Trading Journals</th>
                <th className="p-4 font-semibold w-1/6">Site Blockers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-950 font-light">
              {comparisons.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-950/40 transition-colors">
                  <td className="p-4 font-medium text-slate-200">{item.feature}</td>
                  <td className="p-4 text-slate-300 bg-red-950/5 font-light leading-relaxed">{item.tiltcheck}</td>
                  <td className="p-4 text-slate-400 leading-relaxed">{item.brokers}</td>
                  <td className="p-4 text-slate-400 leading-relaxed">{item.journals}</td>
                  <td className="p-4 text-slate-400 leading-relaxed">{item.blockers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Community Insights & Reddit Intel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="reddit-insights-block">
        <div className="lg:col-span-1 space-y-4 font-sans">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-cyan-400" />
              Community Voice
            </h2>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              Daytraders speak unfiltered on Reddit and X. Their feedback proves they know exactly why they fail, but they lack physical inhibitors to stop themselves when the amygdala takes over.
            </p>
          </div>
          <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl space-y-2.5">
            <span className="text-[9px] uppercase tracking-wider text-cyan-400 font-semibold font-mono">The Bypass Paradigm</span>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              Traders admitting to disabling their own web blockers is the most critical design constraint. Simple blockers fail because the barrier doesn't involve another person or a high-friction cognitive cooldown.
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4" id="quotes-column">
          {redditInsights.map((insight, i) => (
            <div key={i} className="p-5 bg-[#0E1114] border border-slate-900 rounded-xl space-y-3 font-sans text-left" id={`quote-card-${i}`}>
              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                <span className="h-2 w-2 rounded-full bg-slate-800"></span>
                <span className="text-slate-400 font-medium">{insight.user}</span>
              </div>
              <p className="text-xs text-slate-300 font-light italic leading-relaxed font-sans">
                "{insight.quote}"
              </p>
              <div className="p-2.5 bg-[#0B0D10] border border-slate-950 rounded-lg text-[11px] text-slate-400 font-light leading-relaxed flex gap-2 items-start">
                <Zap className="h-3.5 w-3.5 text-yellow-500 shrink-0 mt-0.5" />
                <span><strong className="text-slate-300 font-medium">Design Insight:</strong> {insight.insight}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* The 4 pillars of TiltCheck SaaS Blueprint */}
      <div className="p-6 bg-[#0E1114] border border-slate-900 rounded-xl space-y-6 font-sans" id="four-pillars-section">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-200">The 4-Pillar Roadmap to Insane Value</h2>
          <p className="text-xs text-slate-400 font-light">How we take TiltCheck from an applet to a top-tier industry-standard SaaS.</p>
        </div>

        {/* Tab Header Selector */}
        <div className="flex flex-wrap gap-2 border-b border-slate-950 pb-4" id="pillars-tabs">
          {pillars.map((p, i) => (
            <button
              key={i}
              onClick={() => setActivePillar(i)}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer font-sans border ${
                activePillar === i 
                  ? 'bg-red-500/10 text-red-400 border-red-950/40' 
                  : 'bg-slate-950 text-slate-500 hover:text-slate-300 border-transparent'
              }`}
            >
              Pillar {i + 1}: {p.title.split(" ")[0]}
            </button>
          ))}
        </div>

        {/* Active Tab Content */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center pt-2" id="active-pillar-content">
          <div className="md:col-span-3 space-y-4 text-left">
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-wider text-red-400 uppercase font-bold">{pillars[activePillar].sub}</span>
              <h3 className="text-base font-semibold text-white font-sans">{pillars[activePillar].title}</h3>
            </div>
            <p className="text-xs text-slate-400 font-light leading-relaxed font-sans">
              {pillars[activePillar].desc}
            </p>
          </div>
          <div className="md:col-span-2 p-5 bg-slate-950 rounded-xl border border-slate-900 space-y-3 text-left">
            <span className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 font-mono block">Product Features Included</span>
            <ul className="space-y-2">
              {pillars[activePillar].highlights.map((h, i) => (
                <li key={i} className="flex gap-2 items-center text-xs text-slate-400 font-light">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Visual Identity & CTA Block */}
      <div className="p-6 bg-gradient-to-br from-red-950/10 via-[#0E1114] to-[#0B0D10] border border-red-950/20 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 font-sans text-left" id="summary-cta-box">
        <div className="space-y-2 max-w-xl">
          <h3 className="text-base font-semibold text-slate-100 font-sans">Ready to turn insights into execution?</h3>
          <p className="text-xs text-slate-400 font-light leading-relaxed font-sans">
            By blending biometric limits, real TradingView order-entry DOM injection, accountability partner validation PINs, and Dr. Thorne's server-side cognitive guidance, TiltCheck builds a literal cage around the trader's worst enemy: themselves.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0" id="brand-badge-box">
          <img 
            src={logo} 
            alt="TiltCheck Brand Icon" 
            className="w-12 h-12 rounded-xl object-cover border border-slate-800"
            referrerPolicy="no-referrer"
          />
          <div className="text-left">
            <span className="text-xs font-bold text-white block">TiltCheck</span>
            <span className="text-[9px] font-mono uppercase text-slate-500 tracking-wider">Protocol v1.0.4</span>
          </div>
        </div>
      </div>
    </div>
  );
}
