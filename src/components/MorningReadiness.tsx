import { Heart, Moon, ShieldAlert, Sparkles, CheckSquare, Square, Check, ArrowRight, Loader2, MessageSquare, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { MorningCheck, UserProfile } from '../types';

interface MorningReadinessProps {
  profile: UserProfile;
  onSubmit: (check: MorningCheck, adjustedLossLimit: number) => void;
}

export default function MorningReadiness({ profile, onSubmit }: MorningReadinessProps) {
  const [sleep, setSleep] = useState(7.5);
  const [clarity, setClarity] = useState(8);
  const [stress, setStress] = useState(3);
  const [heartRate, setHeartRate] = useState(65);
  const [planReady, setPlanReady] = useState(false);
  const [notes, setNotes] = useState('');
  const [step, setStep] = useState('input'); // 'input' | 'score'
  const [applyReduction, setApplyReduction] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{ 
    advisory: string; 
    customGuidelines: string[];
    source?: string;
    errorMessage?: string;
  } | null>(null);

  // Score Calculation
  const calculateScore = () => {
    let score = (sleep * 8) + (clarity * 4) + ((10 - stress) * 3) + (planReady ? 15 : 0);
    if (heartRate > 80) {
      score -= (heartRate - 80) * 0.5;
    }
    return Math.max(10, Math.min(100, Math.round(score)));
  };

  const score = calculateScore();
  const adjustedLoss = applyReduction && score < 70 ? Math.round(profile.maxDailyLoss * 0.5) : profile.maxDailyLoss;

  const fetchMorningAdvice = async () => {
    setAiLoading(true);
    try {
      const mockCheck: MorningCheck = {
        id: Math.random().toString(),
        date: new Date().toLocaleDateString('en-US'),
        sleepHours: sleep,
        mentalClarity: clarity,
        stressLevel: stress,
        heartRateResting: heartRate,
        notes,
        morningPlanReady: planReady,
        readinessScore: score
      };

      const response = await fetch('/api/gemini/ready', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          morningCheck: mockCheck
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch pre-session analysis');
      }

      const result = await response.json();
      setAiResult(result);
    } catch (e: any) {
      console.error("Failed to load pre-session analysis:", e);
      setAiResult({
        advisory: `You are starting today's session with a ${score}% readiness score. Your ${profile.primaryPersona}-trading tendencies could be elevated today given your stress level of ${stress}/10. Keep your position size small, wait patiently for setups, and stick to your plan.`,
        customGuidelines: [
          `Verify technical parameters before executing. Do not chase runs outside your planned triggers.`,
          `Reduce initial position sizes by half to manage physiological arousal.`,
          `Log your emotional baseline before and after every trade today.`
        ],
        source: 'fallback',
        errorMessage: e?.message || "Failed to contact the backend service."
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleCheckReadiness = () => {
    setStep('score');
    fetchMorningAdvice();
  };

  const handleSubmit = () => {
    const morningCheck: MorningCheck = {
      id: Math.random().toString(),
      date: new Date().toLocaleDateString('en-US'),
      sleepHours: sleep,
      mentalClarity: clarity,
      stressLevel: stress,
      heartRateResting: heartRate,
      notes,
      morningPlanReady: planReady,
      readinessScore: score
    };
    onSubmit(morningCheck, adjustedLoss);
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-slate-100 flex items-center justify-center font-sans p-6" id="morning-readiness-container">
      <div className="w-full max-w-xl bg-[#12161A] border border-slate-900 rounded-2xl p-8 shadow-2xl space-y-6" id="morning-readiness-card">
        {step === 'input' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 text-left"
            id="readiness-input-step"
          >
            <div className="flex items-center gap-3 border-b border-slate-950 pb-4" id="readiness-header">
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-rose-500">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[10px] font-sans text-slate-500 uppercase tracking-widest block">Pre-trade check</span>
                <h1 className="text-sm font-medium tracking-wide text-slate-200">How are you feeling today?</h1>
              </div>
            </div>

            <div className="space-y-3" id="readiness-intro-block">
              <p className="text-xs text-slate-400 font-light leading-relaxed font-sans">
                Take 30 seconds to check in before you touch your trading platform. We'll adjust your loss limit if you're tired, stressed, or unfocused, stopping you from making costly mistakes.
              </p>
              
              <div className="p-3 bg-red-950/10 border border-red-950/40 rounded-lg text-red-400 text-[11px] font-sans">
                ⚠️ <strong>A quick reminder:</strong> Most blown accounts happen on less than 7 hours of sleep or when skipping your trading plan.
              </div>
            </div>

            <div className="space-y-4" id="readiness-sliders">
              {/* Sleep Hours */}
              <div className="space-y-2" id="input-sleep">
                <div className="flex justify-between text-[10px] text-slate-400 font-sans">
                  <span className="uppercase tracking-widest flex items-center gap-1.5">
                    <Moon className="h-3 w-3 text-indigo-400" /> Sleep last night
                  </span>
                  <span className="text-slate-300 font-medium font-mono">{sleep} hours</span>
                </div>
                <input 
                  id="sleep-range"
                  type="range" 
                  min="4" 
                  max="10" 
                  step="0.5"
                  value={sleep} 
                  onChange={(e) => setSleep(Number(e.target.value))}
                  className="w-full accent-red-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Cognitive Clarity */}
              <div className="space-y-2" id="input-clarity">
                <div className="flex justify-between text-[10px] text-slate-400 font-sans">
                  <span className="uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-cyan-400" /> Focus & mental clarity
                  </span>
                  <span className="text-slate-300 font-medium font-mono">{clarity}/10</span>
                </div>
                <input 
                  id="clarity-range"
                  type="range" 
                  min="1" 
                  max="10" 
                  step="1"
                  value={clarity} 
                  onChange={(e) => setClarity(Number(e.target.value))}
                  className="w-full accent-red-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Stress Level */}
              <div className="space-y-2" id="input-stress">
                <div className="flex justify-between text-[10px] text-slate-400 font-sans">
                  <span className="uppercase tracking-widest flex items-center gap-1.5">
                    <Heart className="h-3 w-3 text-red-400" /> Stress & anxiety level
                  </span>
                  <span className="text-slate-300 font-medium font-mono">{stress}/10</span>
                </div>
                <input 
                  id="stress-range"
                  type="range" 
                  min="1" 
                  max="10" 
                  step="1"
                  value={stress} 
                  onChange={(e) => setStress(Number(e.target.value))}
                  className="w-full accent-red-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Resting Heart Rate */}
              <div className="space-y-2" id="input-heartrate">
                <div className="flex justify-between text-[10px] text-slate-400 font-sans">
                  <span className="uppercase tracking-widest flex items-center gap-1.5">
                    <Heart className="h-3 w-3 text-rose-500 animate-pulse" /> Pulse / heart rate
                  </span>
                  <span className="text-slate-300 font-medium font-mono">{heartRate} BPM</span>
                </div>
                <input 
                  id="heartrate-range"
                  type="range" 
                  min="50" 
                  max="110" 
                  step="1"
                  value={heartRate} 
                  onChange={(e) => setHeartRate(Number(e.target.value))}
                  className="w-full accent-red-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Plan Ready */}
              <div className="flex items-start gap-3 p-4 bg-slate-950 rounded-lg border border-slate-900 cursor-pointer" 
                   onClick={() => setPlanReady(!planReady)}
                   id="checkbox-plan">
                <div className="mt-0.5 shrink-0 text-slate-400" id="checkbox-indicator">
                  {planReady ? (
                    <CheckSquare className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Square className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-medium text-slate-200">My daily plan is ready</h4>
                  <p className="text-[10px] text-slate-500 mt-1 font-light leading-relaxed font-sans">
                    I have verified my trade triggers and directions before starting. I will not trade anything outside my planned scope.
                  </p>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2" id="input-readiness-notes">
                <label className="text-[10px] text-slate-400 uppercase tracking-widest block font-sans">Today's Focus & Notes</label>
                <textarea 
                  id="readiness-notes-textarea"
                  placeholder="E.g., slept moderately, but technical setups look clear on hourly chart. Risk is low..." 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full h-16 px-3 py-2 bg-slate-950 rounded-lg border border-slate-900 text-xs text-slate-200 placeholder-slate-800 outline-none resize-none focus:border-red-500/50 transition-all font-sans"
                />
              </div>
            </div>

            <button
              id="calculate-readiness-btn"
              onClick={handleCheckReadiness}
              className="w-full py-3 bg-slate-100 hover:bg-white text-slate-950 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer font-sans"
            >
              Check if I'm ready to trade
              <ArrowRight className="h-3.5 w-3.5 text-slate-950" />
            </button>
          </motion.div>
        )}

        {step === 'score' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 text-left"
            id="readiness-score-step"
          >
            <div className="flex items-center gap-3 border-b border-slate-950 pb-4" id="score-header">
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-emerald-500">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Assessment</span>
                <h1 className="text-sm font-medium tracking-wide text-slate-200">Ready to trade?</h1>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center py-6 bg-slate-950 rounded-xl border border-slate-900 text-center relative overflow-hidden" id="score-ring-container">
              <div className="relative" id="score-ring">
                <svg className="w-32 h-32" id="score-svg">
                  <circle 
                    className="text-slate-900" 
                    strokeWidth="6" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="52" 
                    cx="64" 
                    cy="64" 
                  />
                  <circle 
                    className={`${score >= 70 ? 'text-emerald-500' : score >= 50 ? 'text-amber-500' : 'text-rose-500'}`} 
                    strokeWidth="6" 
                    strokeDasharray={326.7}
                    strokeDashoffset={326.7 - (326.7 * score) / 100}
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="52" 
                    cx="64" 
                    cy="64" 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center" id="score-text">
                  <span className="text-3xl font-mono font-semibold text-slate-100">{score}%</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-500">Readiness</span>
                </div>
              </div>

              <div className="mt-4" id="readiness-tag">
                <span className={`text-[10px] px-3 py-1 rounded-full uppercase tracking-wider font-mono ${
                  score >= 70 
                    ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/40' 
                    : score >= 50 
                    ? 'bg-amber-950/30 text-amber-400 border border-amber-900/40' 
                    : 'bg-rose-950/30 text-rose-400 border border-rose-900/40'
                }`}>
                  {score >= 70 ? 'Ready: Excellent' : score >= 50 ? 'Ready: Play it safe' : 'Ready: High Risk'}
                </span>
              </div>
            </div>

            {/* AI Advisor Evaluation Card */}
            {aiLoading ? (
              <div className="p-5 bg-slate-950 border border-slate-900 rounded-xl flex flex-col items-center justify-center space-y-3 font-sans" id="ai-loading-box">
                <Loader2 className="h-5 w-5 text-red-500 animate-spin" />
                <p className="text-xs text-slate-400 font-light">Consulting Dr. Elizabeth Thorne's cognitive model...</p>
              </div>
            ) : aiResult ? (
              <div className="p-5 bg-[#12161A] border border-slate-900 rounded-xl space-y-4 font-sans text-left" id="ai-evaluation-box">
                <div className="flex items-center justify-between border-b border-slate-950 pb-2.5" id="ai-eval-header">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${aiResult.source === 'gemini' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`}></span>
                    <span className="text-[10px] text-slate-300 font-sans tracking-wide uppercase font-semibold">Dr. Elizabeth Thorne • Pre-Session Evaluation</span>
                  </div>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium border uppercase tracking-wider ${
                    aiResult.source === 'gemini' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-950/30' 
                      : 'bg-amber-500/10 text-amber-400 border-amber-950/30'
                  }`}>
                    {aiResult.source === 'gemini' ? 'AI Active' : 'Fallback Engine'}
                  </span>
                </div>

                {/* API Status Alert when Fallback or Rate Limited */}
                {aiResult.source === 'fallback' && (
                  <div className="p-2.5 bg-amber-950/20 border border-amber-900/30 rounded-lg text-[10px] text-slate-400 space-y-1" id="pre-session-api-status-box">
                    <div className="text-amber-400 font-medium font-sans">Adaptive Guardrail Mode Active</div>
                    <p className="font-light leading-relaxed font-sans">
                      {aiResult.errorMessage || "Check your API keys in Settings. Running offline behavioral heuristics engine instead."}
                    </p>
                  </div>
                )}

                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase tracking-wider text-slate-500 font-sans block">Advisory Guidance</span>
                  <p className="text-xs text-slate-300 font-light leading-relaxed font-sans">{aiResult.advisory}</p>
                </div>
                <div className="space-y-2 pt-2 border-t border-slate-950/40">
                  <span className="text-[9px] uppercase tracking-wider text-slate-500 font-sans block">Session Guidelines</span>
                  <ul className="space-y-1.5">
                    {aiResult.customGuidelines.map((g, i) => (
                      <li key={i} className="flex gap-2 items-start text-xs text-slate-400 font-light font-sans">
                        <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{g}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}

            {/* Dynamic Intervention Banner */}
            {score < 70 && (
              <div className="p-4 bg-amber-950/20 border border-amber-900/40 rounded-xl space-y-3 font-sans" id="risk-reduction-intervention">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <h4 className="text-xs font-semibold text-amber-400 tracking-wide">We recommend cutting your risk today</h4>
                    <p className="text-[11px] text-slate-400 font-light mt-1 leading-relaxed">
                      Your readiness score is <strong className="text-amber-400">{score}%</strong>. When your focus is low or stress is high, you're much more likely to make emotional mistakes. We suggest cutting your maximum daily loss limit by <strong>50%</strong> today to keep your losses small.
                    </p>
                  </div>
                </div>

                <div 
                  className="flex items-center gap-3 p-3 bg-slate-950 rounded-lg border border-slate-900 cursor-pointer hover:border-slate-800 transition-colors mt-2"
                  onClick={() => setApplyReduction(!applyReduction)}
                  id="reduction-toggle"
                >
                  <div className="mt-0.5 shrink-0" id="reduction-indicator">
                    {applyReduction ? (
                      <CheckSquare className="h-4 w-4 text-amber-500" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-700" />
                    )}
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-300 font-medium font-sans">Protect my capital today</span>
                    <p className="text-[9px] text-slate-500 font-light font-sans">Cut max daily loss limit to ${Math.round(profile.maxDailyLoss * 0.5)} for this session.</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-2 text-xs" id="score-actions">
              <button
                id="recalibrate-btn"
                onClick={() => setStep('input')}
                className="px-4 py-3 bg-slate-950 hover:bg-slate-900 border border-slate-900 text-slate-400 rounded-lg transition-all cursor-pointer font-sans"
              >
                Recalibrate
              </button>
              <button
                id="submit-session-readiness-btn"
                onClick={handleSubmit}
                className="flex-1 py-3 bg-slate-100 hover:bg-white text-slate-950 font-medium rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                Launch Trading Session
                <Check className="h-3.5 w-3.5 text-slate-950" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
