import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFallbackReflectiveResponse, shouldTriggerHardLock } from './sessionLogic';

test('hard lock triggers only at the configured consecutive-loss limit', () => {
  assert.equal(shouldTriggerHardLock({ losses: 2, cooldownCount: 0 }, { maxConsecutiveLosses: 3 }), false);
  assert.equal(shouldTriggerHardLock({ losses: 3, cooldownCount: 1 }, { maxConsecutiveLosses: 3 }), true);
  assert.equal(shouldTriggerHardLock({ losses: 4, cooldownCount: 2 }, { maxConsecutiveLosses: 3 }), false);
});

test('fallback reflection analysis uses the trader notes and current risk context', () => {
  const response = buildFallbackReflectiveResponse(
    {
      losses: 2,
      cooldownCount: 1,
      reflectionNotes: 'I revenge-traded after a stop loss and ignored my plan.'
    },
    { readinessScore: 45 }
  );

  assert.match(response.analysis, /revenge/i);
  assert.match(response.analysis, /2/i);
  assert.ok(response.decisionQualityScore <= 100);
  assert.ok(response.decisionQualityScore >= 1);
});
