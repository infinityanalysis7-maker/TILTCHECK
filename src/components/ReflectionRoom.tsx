import { Sparkles, MessageSquare, BrainCircuit, Heart, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { SessionLog, MorningCheck } from '../types';
import { buildFallbackReflectiveResponse } from '../utils/sessionLogic';

interface ReflectionRoomProps {
  currentSession: SessionLog | null;
  morningCheck: MorningCheck | null;
  onSaveSession: (completedSession: SessionLog) => void;
}

export default function ReflectionRoom({ currentSession, morningCheck, onSaveSession }: ReflectionRoomProps) {
  const [reflectionNotes, setReflectionNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiReport, setAiReport] = useState<{
    decisionQualityScore: number;
    analysis: string;
    actionableRecommendations: string[];
    prediction: string;
    source?: string;
    errorMessage?: string;
  } | null>(null);

  if (!currentSession) return null;

  const handleFetchReport = async () => {
    setLoading(true);
    try {
      const sessionWithNotes = {
        ...currentSession,
        reflectionNotes
      };

      const response = await fetch('/api/gemini/reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionLog: sessionWithNotes,
          morningCheck
        })
      });

      if (!response.ok) {
        throw new Error('Server reported an issue');
      }

      const report = await response.json();
      setAiReport(report);
    } catch (e: any) {
      console.error("Failed to generate AI psychologist report, loading fallback:", e);
      setAiReport(buildFallbackReflectiveResponse({
        losses: currentSession.losses,
        cooldownCount: currentSession.cooldownCount,
        reflectionNotes
      }, morningCheck || undefined));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToJournal = () => {
    if (!aiReport) return;
    
    const completedSession: SessionLog = {
      ...currentSession,
      status: 'completed',
      endTime: new Date().toLocaleTimeString('en-US'),
      reflectionNotes,
      aiCoachingFeedback: aiReport.analysis + "\n\nRecommendations:\n" + aiReport.actionableRecommendations.map(r => `• ${r}`).join('\n') + "\n\nForecast: " + aiReport.prediction,
      decisionQualityScore: aiReport.decisionQualityScore
    };
    
    onSaveSession(completedSession);
  };

  return (
    <div className="max-w-2xl w-full mx-auto p-6 space-y-6 text-slate-100 font-sans" id="reflection-room-view">
      
      <header className="flex items-center gap-3 border-b border-slate-900 pb-4 text-left" id="reflection-header">
        <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-cyan-400">
          <BrainCircuit className="h-4 w-4" />
        </div>
        <div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Rules Enforcement</span>
          <h1 className="text-sm font-medium text-slate-200 font-sans">The Reflection Ledger</h1>
        </div>
      </header>

      {!aiReport ? (
        <div className="bg-[#12161A] border border-slate-900 rounded-xl p-6 text-left space-y-6" id="reflection-entry-panel font-sans">
          <div className="space-y-2">
            <h2 className="text-sm font-medium text-slate-200">Log What Happened</h2>
            <p className="text-xs text-slate-500 font-light leading-relaxed">
              Analyze your actions honestly. What emotional trigger did you face? Did your entries match your morning plan, or did you stray due to FOMO or revenge?
            </p>
          </div>

          <div className="space-y-2 font-sans" id="reflection-textarea-group">
            <label className="text-[10px] text-slate-400 uppercase tracking-widest block font-medium">Trader's reflective notes</label>
            <textarea 
              id="reflection-notes-textarea"
              placeholder="Write honestly... 'I became frustrated after the second stop-loss because I thought the liquidity sweep was finished. I entered a third trade out of anger, breaking size rules...'" 
              value={reflectionNotes} 
              onChange={(e) => setReflectionNotes(e.target.value)}
              className="w-full h-32 px-4 py-3 bg-[#0B0D10] rounded-xl border border-slate-900 text-xs text-slate-200 placeholder-slate-800 outline-none focus:border-cyan-500/50 transition-all resize-none font-sans"
            />
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-6 space-y-3 font-sans" id="reflection-loading">
              <Loader2 className="h-6 w-6 text-cyan-500 animate-spin" />
              <p className="text-xs text-slate-500 animate-pulse">
                Analyzing your rule compliance...
              </p>
            </div>
          ) : (
            <button
              id="analyze-session-btn"
              onClick={handleFetchReport}
              disabled={!reflectionNotes.trim()}
              className="w-full py-3 bg-slate-100 hover:bg-white text-slate-950 text-xs font-medium rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed font-sans"
            >
              <Sparkles className="h-4 w-4 text-slate-950 fill-current" />
              Get AI Rule Audit
            </button>
          )}
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6 text-left"
          id="reflection-report-panel"
        >
          {/* Main Scoring Report Card */}
          <div className="bg-[#12161A] border border-slate-900 rounded-xl p-6 space-y-6 font-sans" id="report-main-card">
            <div className="flex items-center justify-between border-b border-slate-950 pb-4" id="report-title-bar">
              <div className="flex items-center gap-2" id="report-author">
                <span className={`w-2 h-2 rounded-full ${aiReport.source === 'gemini' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`}></span>
                <span className="text-[10px] text-slate-300 font-sans font-medium">TiltCheck AI Assistant • Audit Report</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[8px] px-1.5 py-0.5 rounded font-medium border uppercase tracking-wider ${
                  aiReport.source === 'gemini' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-950/30' 
                    : 'bg-amber-500/10 text-amber-400 border-amber-950/30'
                }`}>
                  {aiReport.source === 'gemini' ? 'AI Audit Active' : 'Fallback Engine'}
                </span>
                <span className="text-[10px] font-mono text-slate-500">{new Date().toLocaleDateString()}</span>
              </div>
            </div>

            {/* API Status Alert when Fallback or Rate Limited */}
            {aiReport.source === 'fallback' && (
              <div className="p-3 bg-amber-950/20 border border-amber-900/30 rounded-xl text-[10px] text-slate-400 space-y-1 text-left" id="reflection-api-status-box">
                <div className="text-amber-400 font-medium font-sans flex items-center gap-1.5">
                  <span>Adaptive Guardrail Active</span>
                </div>
                <p className="font-light leading-relaxed font-sans">
                  {aiReport.errorMessage || "Check your API keys in Settings. Running offline behavioral heuristics engine instead."}
                </p>
              </div>
            )}

            {/* Score ring and title */}
            <div className="flex flex-col md:flex-row items-center gap-6 p-4 bg-slate-950 rounded-xl border border-slate-900" id="report-score-block font-sans">
              <div className="relative shrink-0" id="report-score-ring">
                <svg className="w-24 h-24" id="report-score-svg">
                  <circle className="text-slate-900" strokeWidth="5" stroke="currentColor" fill="transparent" r="38" cx="48" cy="48" />
                  <circle 
                    className={`${aiReport.decisionQualityScore >= 75 ? 'text-emerald-500' : aiReport.decisionQualityScore >= 50 ? 'text-amber-500' : 'text-rose-500'}`} 
                    strokeWidth="5" 
                    strokeDasharray={238.7}
                    strokeDashoffset={238.7 - (238.7 * aiReport.decisionQualityScore) / 100}
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="38" 
                    cx="48" 
                    cy="48" 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center" id="report-score-text">
                  <span className="text-xl font-mono font-bold text-slate-100">{aiReport.decisionQualityScore}</span>
                  <span className="text-[8px] uppercase tracking-wider text-slate-500">Rules Score</span>
                </div>
              </div>

              <div className="space-y-1.5" id="report-score-desc">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Rule Compliance Score</h3>
                <p className="text-[11px] text-slate-500 font-light leading-relaxed">
                  This score measures how well you followed your own rules, regardless of whether the trade won or lost. It prioritizes keeping risk small and sitting on your hands.
                </p>
              </div>
            </div>

            {/* Analysis Block */}
            <div className="space-y-2" id="report-analysis">
              <h4 className="text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                <MessageSquare className="h-3.5 w-3.5 text-cyan-400" /> What went wrong
              </h4>
              <p className="text-xs text-slate-300 font-light leading-relaxed font-sans bg-slate-950 p-4 rounded-xl border border-slate-900 whitespace-pre-wrap">
                {aiReport.analysis}
              </p>
            </div>

            {/* Recommendations List */}
            <div className="space-y-3" id="report-recommendations">
              <h4 className="text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                <Heart className="h-3.5 w-3.5 text-rose-400" /> How to recover for tomorrow
              </h4>
              <ul className="space-y-2 font-sans" id="recommendations-list">
                {aiReport.actionableRecommendations.map((rec, i) => (
                  <li key={i} className="flex gap-2.5 items-start text-xs text-slate-400 font-light" id={`rec-item-${i}`}>
                    <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Risk Forecast */}
            <div className="p-4 bg-amber-950/20 border border-amber-900/40 rounded-xl space-y-1 text-left" id="report-forecast">
              <h4 className="text-[10px] text-amber-400 uppercase tracking-widest">Risk Warning</h4>
              <p className="text-[11px] text-slate-300 font-light leading-relaxed">
                {aiReport.prediction}
              </p>
            </div>

          </div>

          <button
            id="seal-session-btn"
            onClick={handleSaveToJournal}
            className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/20 font-sans"
          >
            <ShieldCheck className="h-4 w-4 text-slate-950" />
            Save Audit to Journal
          </button>
        </motion.div>
      )}

    </div>
  );
}
