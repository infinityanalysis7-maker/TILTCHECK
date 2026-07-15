import { FileText, ChevronDown, ChevronUp, CheckCircle, Flame, Calendar, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { SessionLog } from '../types';

interface JournalProps {
  pastSessions: SessionLog[];
  onClearJournal: () => void;
}

export default function Journal({ pastSessions, onClearJournal }: JournalProps) {
  const [expandedSession, setExpandedSession] = useState<string | null>(null);

  const toggleSession = (id: string) => {
    setExpandedSession(expandedSession === id ? null : id);
  };

  return (
    <div className="max-w-3xl w-full mx-auto p-6 space-y-6 text-slate-100 font-sans" id="journal-view">
      
      <header className="flex items-center justify-between border-b border-slate-900 pb-4 text-left" id="journal-header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-slate-300">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[10px] font-sans text-slate-500 block">Local ledger</span>
            <h1 className="text-sm font-sans font-medium tracking-wide text-slate-200">Session Journal & Ledger</h1>
          </div>
        </div>

        {pastSessions.length > 0 && (
          <button
            id="clear-journal-btn"
            onClick={onClearJournal}
            className="px-3 py-1.5 bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-[10px] font-mono text-red-400 rounded transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="h-3 w-3" /> Clear History
          </button>
        )}
      </header>

      {pastSessions.length === 0 ? (
        <div className="py-20 text-center bg-[#12161A] border border-slate-900 rounded-xl space-y-3" id="journal-empty">
          <FileText className="h-8 w-8 text-slate-700 mx-auto" />
          <p className="text-xs font-mono text-slate-300">Your next emotional check-in will appear here.</p>
          <p className="text-[11px] text-slate-500 max-w-sm mx-auto font-light leading-relaxed font-sans">
            The goal isn't more trades — it's better decisions. Keep your hands off the keyboard on low-readiness days, and let TiltCheck handle your risk bounds. Your session metrics, notes, and audits will save here.
          </p>
        </div>
      ) : (
        <div className="space-y-4" id="journal-list">
          {pastSessions.map((session, index) => {
            const isExpanded = expandedSession === session.id;
            const score = session.decisionQualityScore || 70;
            const isPositive = session.netProfitLoss >= 0;

            return (
              <div 
                key={session.id || index}
                className="bg-[#12161A] border border-slate-900 rounded-xl overflow-hidden transition-all text-left"
                id={`journal-session-${session.id}`}
              >
                {/* Expandable Header */}
                <div 
                  className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-900/30 transition-colors"
                  onClick={() => toggleSession(session.id)}
                  id={`journal-session-header-${session.id}`}
                >
                  <div className="flex items-center gap-4" id="header-left">
                    <div className="h-8 w-8 rounded-lg bg-slate-950 border border-slate-900 flex items-center justify-center text-slate-400" id="session-icon">
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div id="session-meta">
                      <div className="text-xs font-mono font-semibold text-slate-300">Session {pastSessions.length - index}</div>
                      <span className="text-[10px] font-mono text-slate-500">{session.startTime}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 font-mono" id="header-right">
                    <div className="text-right" id="pnl-header-col">
                      <span className="text-[9px] text-slate-500 block">Net P&L</span>
                      <span className={`text-sm font-semibold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isPositive ? `+$${session.netProfitLoss}` : `-$${Math.abs(session.netProfitLoss)}`}
                      </span>
                    </div>

                    <div className="text-right" id="score-header-col">
                      <span className="text-[9px] text-slate-500 block">Decision score</span>
                      <span className={`text-sm font-semibold ${score >= 75 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {score}%
                      </span>
                    </div>

                    <div className="text-slate-500" id="header-expand-icon">
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details Body */}
                {isExpanded && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="border-t border-slate-950 bg-slate-950/40 p-5 space-y-4 text-xs font-mono"
                    id={`journal-expanded-body-${session.id}`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left border-b border-slate-950 pb-4" id="expanded-stats-grid">
                      <div id="stat-execution">
                        <span className="text-slate-500 block text-[9px]">Execution parameters</span>
                        <p className="text-slate-300 font-medium mt-1">Total Trades: {session.totalTrades}</p>
                        <p className="text-slate-400 mt-0.5">Wins: {session.wins} • Losses: {session.losses}</p>
                      </div>

                      <div id="stat-interventions">
                        <span className="text-slate-500 block text-[9px]">Firewall interventions</span>
                        <p className="text-slate-300 font-medium mt-1">Cooldowns Triggered: {session.cooldownCount}</p>
                        <p className="text-slate-400 mt-0.5">{session.cooldownCount > 0 ? 'Digital Blocker Active' : 'Consistent execution'}</p>
                      </div>

                      <div id="stat-readiness">
                        <span className="text-slate-500 block text-[9px]">Morning readiness score</span>
                        <p className="text-slate-300 font-medium mt-1">Score: {session.initialReadinessScore}%</p>
                        <p className="text-slate-400 mt-0.5">Sleep/stress parameters calibrated</p>
                      </div>
                    </div>

                    {/* Reflection Notes */}
                    <div className="text-left space-y-1.5" id="expanded-notes">
                      <span className="text-slate-500 block text-[9px]">Trader's decompression notes</span>
                      <p className="text-slate-300 font-light font-sans leading-relaxed italic bg-[#0B0D10] p-4 rounded-xl border border-slate-900">
                        "{session.reflectionNotes || 'No notes saved for this session.'}"
                      </p>
                    </div>

                    {/* AI Coach Report */}
                    <div className="text-left space-y-1.5" id="expanded-ai">
                      <span className="text-cyan-500 block text-[9px] font-medium tracking-wide">★ AI Rule Audit & Feedback</span>
                      <p className="text-slate-300 font-light font-sans leading-relaxed bg-[#0B0D10] p-4 rounded-xl border border-cyan-900/10 whitespace-pre-wrap">
                        {session.aiCoachingFeedback || 'AI audit not requested.'}
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
