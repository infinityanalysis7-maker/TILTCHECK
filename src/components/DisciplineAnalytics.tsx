import { Sparkles, Calendar, ShieldCheck, Flame, TrendingUp, TrendingDown, Clock, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { SessionLog, UserProfile } from '../types';

interface DisciplineAnalyticsProps {
  profile: UserProfile;
  pastSessions: SessionLog[];
}

export default function DisciplineAnalytics({ profile, pastSessions }: DisciplineAnalyticsProps) {
  
  // Create mock historical data if pastSessions is empty
  const defaultHistory: { date: string; score: number; pnl: number; tiltRisk: number }[] = [
    { date: '07/10', score: 85, pnl: 400, tiltRisk: 20 },
    { date: '07/11', score: 90, pnl: 250, tiltRisk: 15 },
    { date: '07/12', score: 45, pnl: -600, tiltRisk: 80 }, // Tilted
    { date: '07/13', score: 95, pnl: 150, tiltRisk: 10 }, // Calibrated recovery
    { date: '07/14', score: 88, pnl: 300, tiltRisk: 25 },
  ];

  const data = pastSessions.length > 0 
    ? pastSessions.map((s, idx) => ({
        date: s.startTime ? new Date(s.startTime).toLocaleDateString(undefined, {month: 'numeric', day: 'numeric'}) : `S-${idx+1}`,
        score: s.decisionQualityScore || 70,
        pnl: s.netProfitLoss,
        tiltRisk: s.cooldownCount * 25
      }))
    : defaultHistory;

  // Compute stats
  const averageDiscipline = Math.round(data.reduce((sum, item) => sum + item.score, 0) / data.length);
  const totalPnL = data.reduce((sum, item) => sum + item.pnl, 0);
  const avgTiltRisk = Math.round(data.reduce((sum, item) => sum + item.tiltRisk, 0) / data.length);
  const tiltIncidents = pastSessions.reduce((sum, item) => sum + item.cooldownCount, 0);

  // Custom SVG line chart coordinates generator
  const getLineCoordinates = (key: 'score' | 'pnl' | 'tiltRisk', height: number, width: number) => {
    const padding = 30;
    const chartHeight = height - padding * 2;
    const chartWidth = width - padding * 2;
    
    let maxVal = key === 'pnl' ? Math.max(...data.map(d => Math.abs(d.pnl)), 500) : 100;
    let minVal = key === 'pnl' ? -maxVal : 0;
    
    return data.map((item, index) => {
      const x = padding + (index / (data.length - 1)) * chartWidth;
      const val = item[key];
      const normalizedY = (val - minVal) / (maxVal - minVal);
      const y = padding + (1 - normalizedY) * chartHeight;
      return { x, y, val };
    });
  };

  const scoreCoords = getLineCoordinates('score', 180, 500);
  const pnlCoords = getLineCoordinates('pnl', 180, 500);

  const pointsScoreStr = scoreCoords.map(c => `${c.x},${c.y}`).join(' ');
  const pointsPnlStr = pnlCoords.map(c => `${c.x},${c.y}`).join(' ');

  return (
    <div className="max-w-4xl w-full mx-auto p-6 space-y-6 text-slate-100 font-sans" id="analytics-view">
      
      <header className="flex items-center gap-3 border-b border-slate-900 pb-4 text-left" id="analytics-header">
        <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-indigo-400">
          <Calendar className="h-4 w-4" />
        </div>
        <div>
          <span className="text-[10px] font-sans text-slate-500 block">Performance patterns</span>
          <h1 className="text-sm font-medium text-slate-200">How well did you follow your rules?</h1>
        </div>
      </header>

      {/* Summary Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="analytics-bento">
        
        {/* Average Discipline */}
        <div className="bg-[#12161A] border border-slate-900 rounded-xl p-5 text-left space-y-2" id="analytics-bento-1">
          <span className="text-[9px] font-sans text-slate-500 block font-light">Average discipline score</span>
          <div className="flex items-baseline gap-2" id="avg-discipline-stat">
            <span className={`text-3xl font-mono font-bold ${averageDiscipline >= 75 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {averageDiscipline}%
            </span>
            <span className="text-[10px] text-slate-500">Adherence</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal font-light">
            Measure of how closely you respected pre-session contracts.
          </p>
        </div>

        {/* Total Net Profit/Loss */}
        <div className="bg-[#12161A] border border-slate-900 rounded-xl p-5 text-left space-y-2" id="analytics-bento-2">
          <span className="text-[9px] font-sans text-slate-500 block font-light">Total P&L</span>
          <div className="flex items-baseline gap-1" id="total-pnl-stat">
            <span className={`text-3xl font-mono font-bold ${totalPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {totalPnL >= 0 ? `+$${totalPnL}` : `-$${Math.abs(totalPnL)}`}
            </span>
            <span className="text-[9px] font-sans text-slate-500">USD</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal font-light">
            Net capital outcome across your sessions.
          </p>
        </div>

        {/* Dynamic Tilt risk index */}
        <div className="bg-[#12161A] border border-slate-900 rounded-xl p-5 text-left space-y-2" id="analytics-bento-3">
          <span className="text-[9px] font-sans text-slate-500 block font-light">Adrenaline risk index</span>
          <div className="flex items-baseline gap-2" id="tilt-risk-stat">
            <span className={`text-3xl font-mono font-bold ${avgTiltRisk < 35 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {avgTiltRisk}%
            </span>
            <span className="text-[10px] text-slate-500">Tilt risk</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal font-light">
            Historical measure of frustration and overtrading signs, based on cooldown events and session volatility.
          </p>
        </div>

        {/* Bio Intervention locks triggered */}
        <div className="bg-[#12161A] border border-slate-900 rounded-xl p-5 text-left space-y-2" id="analytics-bento-4">
          <span className="text-[9px] font-sans text-slate-500 block font-light">Active blocker interventions</span>
          <div className="flex items-baseline gap-2" id="cooldowns-stat">
            <span className="text-3xl font-mono font-bold text-slate-200">
              {tiltIncidents}
            </span>
            <span className="text-[10px] text-rose-400 font-sans">Prevented blowouts</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal font-light">
            Times the blocker protocol interrupted the session to protect your capital.
          </p>
        </div>

      </div>

      {/* SVG Vector Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="charts-grid">
        
        {/* Decision Quality Score chart */}
        <div className="bg-[#12161A] border border-slate-900 rounded-xl p-6 text-left space-y-4" id="chart-decision-quality">
          <div className="flex justify-between items-center" id="dq-chart-header">
            <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Rule compliance trend
            </span>
            <span className="text-[10px] text-slate-500">Last 5 sessions</span>
          </div>

          <div className="relative flex justify-center py-2" id="score-svg-chart-container">
            <svg viewBox="0 0 500 180" className="w-full h-[180px] overflow-visible" id="score-svg-chart">
              {/* Grid Lines */}
              <line x1="30" y1="30" x2="470" y2="30" stroke="#1C2127" strokeDasharray="3,3" />
              <line x1="30" y1="90" x2="470" y2="90" stroke="#1C2127" strokeDasharray="3,3" />
              <line x1="30" y1="150" x2="470" y2="150" stroke="#1C2127" strokeDasharray="3,3" />
              
              {/* Area Fill Gradient under Score line */}
              <path 
                d={`M ${scoreCoords[0].x} 150 ` + scoreCoords.map(c => `L ${c.x} ${c.y}`).join(' ') + ` L ${scoreCoords[scoreCoords.length - 1].x} 150 Z`}
                fill="url(#score-grad)"
                opacity="0.1"
              />

              {/* Score Line */}
              <polyline 
                fill="none" 
                stroke="#10B981" 
                strokeWidth="2.5" 
                points={pointsScoreStr} 
              />

              {/* Score Points */}
              {scoreCoords.map((c, i) => (
                <g key={i} id={`dq-point-group-${i}`}>
                  <circle cx={c.x} cy={c.y} r="4" className="fill-[#0B0D10] stroke-[#10B981] stroke-2" />
                  <text x={c.x} y={c.y - 10} className="fill-slate-400 text-[10px] font-mono text-center" textAnchor="middle">{c.val}%</text>
                  <text x={c.x} y={170} className="fill-slate-600 text-[9px] font-mono" textAnchor="middle">{data[i].date}</text>
                </g>
              ))}

              <defs id="svg-defs">
                <linearGradient id="score-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Capital Drawdown PnL Chart */}
        <div className="bg-[#12161A] border border-slate-900 rounded-xl p-6 text-left space-y-4" id="chart-capital-drawdown">
          <div className="flex justify-between items-center" id="pnl-chart-header">
            <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-cyan-400" /> Net P&L per session
            </span>
            <span className="text-[10px] text-slate-500">USD Equities</span>
          </div>

          <div className="relative flex justify-center py-2" id="pnl-svg-chart-container">
            <svg viewBox="0 0 500 180" className="w-full h-[180px] overflow-visible" id="pnl-svg-chart">
              {/* Grid Lines */}
              <line x1="30" y1="30" x2="470" y2="30" stroke="#1C2127" strokeDasharray="3,3" />
              <line x1="30" y1="90" x2="470" y2="90" stroke="#1C2127" strokeWidth="1.5" /> {/* Baseline 0 */}
              <line x1="30" y1="150" x2="470" y2="150" stroke="#1C2127" strokeDasharray="3,3" />

              {/* Area Fill under line */}
              <path 
                d={`M ${pnlCoords[0].x} 90 ` + pnlCoords.map(c => `L ${c.x} ${c.y}`).join(' ') + ` L ${pnlCoords[pnlCoords.length - 1].x} 90 Z`}
                fill="url(#pnl-grad)"
                opacity="0.1"
              />

              {/* PnL Line */}
              <polyline 
                fill="none" 
                stroke="#06B6D4" 
                strokeWidth="2.5" 
                points={pointsPnlStr} 
              />

              {/* Points */}
              {pnlCoords.map((c, i) => (
                <g key={i} id={`pnl-point-group-${i}`}>
                  <circle cx={c.x} cy={c.y} r="4" className="fill-[#0B0D10] stroke-[#06B6D4] stroke-2" />
                  <text x={c.x} y={c.val >= 0 ? c.y - 10 : c.y + 16} className={`text-[10px] font-mono ${c.val >= 0 ? 'fill-emerald-400' : 'fill-rose-400'}`} textAnchor="middle">
                    {c.val >= 0 ? `+$${c.val}` : `-$${Math.abs(c.val)}`}
                  </text>
                  <text x={c.x} y={170} className="fill-slate-600 text-[9px] font-mono" textAnchor="middle">{data[i].date}</text>
                </g>
              ))}

              <defs id="svg-defs-pnl">
                <linearGradient id="pnl-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#06B6D4" />
                  <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

      </div>

      {/* Structured, Clean Scannable Metrics Row */}
      <div className="p-5 bg-slate-950 rounded-xl border border-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-6 text-left" id="analytics-advice-panel">
        <div className="flex items-start gap-4" id="advice-diag-info">
          <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-medium text-slate-300">Your weakness profile</h4>
            <p className="text-xs text-slate-500 font-light leading-relaxed max-w-md font-sans">
              Your active blocker protects you when stress runs high. Tracking your adherence patterns helps you trade cleaner and keep losses small.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 font-sans text-xs border-t md:border-t-0 md:border-l border-slate-900 pt-4 md:pt-0 md:pl-6 shrink-0" id="diagnostic-scannable-grid">
          <div>
            <span className="text-slate-600 block text-[9px]">Main weakness</span>
            <span className="text-slate-200 font-semibold block mt-0.5">Revenge trading</span>
          </div>
          <div>
            <span className="text-slate-600 block text-[9px]">High-risk time</span>
            <span className="text-slate-200 font-semibold block mt-0.5">Hour 2</span>
          </div>
          <div>
            <span className="text-slate-600 block text-[9px]">Saved capital</span>
            <span className="text-emerald-400 font-semibold block mt-0.5 font-mono">32% decrease</span>
          </div>
        </div>
      </div>

    </div>
  );
}
