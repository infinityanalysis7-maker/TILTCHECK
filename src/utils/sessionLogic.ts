export interface SessionLockContext {
  losses: number;
  cooldownCount: number;
  reflectionNotes?: string;
}

export interface LockProfileContext {
  maxConsecutiveLosses: number;
}

export function shouldTriggerHardLock(session: SessionLockContext, profile: LockProfileContext) {
  return session.losses === profile.maxConsecutiveLosses;
}

export function buildFallbackReflectiveResponse(session: SessionLockContext, morningCheck?: { readinessScore?: number }) {
  const readinessScore = morningCheck?.readinessScore ?? 100;
  const noteSummary = session.reflectionNotes?.trim() || 'No reflection notes were logged.';
  const riskDescriptor = readinessScore < 50 ? 'low readiness' : 'elevated stress';
  const lossCountText = session.losses > 0 ? `${session.losses} consecutive loss${session.losses === 1 ? '' : 'es'}` : 'a clean run';

  return {
    decisionQualityScore: Math.max(20, Math.min(95, 100 - (session.losses * 10) - (session.cooldownCount * 8) - (readinessScore < 50 ? 10 : 0))),
    analysis: `Your notes point to a ${riskDescriptor} trading state. You recorded ${lossCountText}, and your reflection says ${noteSummary.toLowerCase()}. This suggests the session was shaped by emotional reactions rather than your pre-session plan.`,
    actionableRecommendations: [
      'Take a 20-minute break before placing another trade and review your original plan.',
      'Write one concrete rule you will follow on your next setup and keep it visible.',
      'Use a 3-minute breathing reset before re-entering the market.'
    ],
    prediction: 'A repeat of this pattern is likely to raise impulsive execution risk. Protect your capital by avoiding fresh entries until you feel calm and structured.',
    source: 'fallback',
    errorMessage: 'Adaptive Guardrail Mode Active. Dr. Elizabeth Thorne is providing a locally guided response.'
  };
}
