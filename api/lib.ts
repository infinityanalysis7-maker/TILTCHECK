import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

let ai: GoogleGenAI | null = null;
let isGeminiBlocked = false;

const apiKey = process.env.GEMINI_API_KEY;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} else {
  console.warn('GEMINI_API_KEY is not defined. Serverless functions will run in fallback mock mode for coaching sessions.');
}

function handleGeminiError(error: any, context: string) {
  const msg = error?.message || String(error);
  const isDenied = msg.toLowerCase().includes('denied') ||
    msg.toLowerCase().includes('403') ||
    msg.toLowerCase().includes('forbidden') ||
    msg.toLowerCase().includes('permission') ||
    msg.toLowerCase().includes('blocked');
  const isQuota = msg.toLowerCase().includes('quota') ||
    msg.toLowerCase().includes('429') ||
    msg.toLowerCase().includes('limit');

  if (isDenied) {
    isGeminiBlocked = true;
    console.warn(`[Gemini API] Access restricted or project denied (${context}). Switched to local cognitive simulation mode.`);
  } else {
    console.error(`[Gemini API] Error in ${context}:`, error);
  }

  return { isDenied, isQuota, msg };
}

function fallbackReflect(sessionLog: any) {
  return {
    decisionQualityScore: Math.max(25, Math.min(95, 100 - (sessionLog.losses * 12) - (sessionLog.cooldownCount * 15))),
    analysis: `You have completed your trading session. Based on your inputs, you maintained moderate risk controls but encountered stress spikes. You experienced ${sessionLog.cooldownCount} cooldown periods which helped prevent severe emotional trading.`,
    actionableRecommendations: [
      'Step away from the trading terminal for at least 30 minutes to let your nervous system reset.',
      'Review your pre-trade checklist to see if your latest entry followed your formal setup.',
      'Practice 3 minutes of box breathing before analyzing your chart for tomorrow's plan.'
    ],
    prediction: 'Elevated risk of impulsive behavior if you re-enter the market today. Your frustration level peaked after consecutive losses.',
    source: 'fallback',
    errorMessage: 'Offline Adaptive Guardrail Mode Active. Dr. Elizabeth Thorne\'s heuristics model is managing your behavioral capital.'
  };
}

function fallbackReady(profile: any, morningCheck: any) {
  return {
    advisory: `You are starting today's session with a ${morningCheck.readinessScore}% readiness score. Your ${profile.primaryPersona}-trading tendencies could be elevated today given your stress level of ${morningCheck.stressLevel}/10. Keep your position size small, wait patiently for setups, and stick to your plan.`,
    customGuidelines: [
      'Verify technical parameters before executing. Do not chase runs outside your planned triggers.',
      'Reduce initial position sizes by half to manage physiological arousal.',
      'Log your emotional baseline before and after every trade today.'
    ],
    source: 'fallback',
    errorMessage: 'Offline Adaptive Guardrail Mode Active. Dr. Elizabeth Thorne\'s heuristics model is managing your behavioral capital.'
  };
}

export { ai, isGeminiBlocked, handleGeminiError, fallbackReflect, fallbackReady, Type };
