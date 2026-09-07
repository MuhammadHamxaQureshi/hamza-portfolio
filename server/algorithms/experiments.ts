import { Experiment, ExperimentAssignment } from '../types';

/**
 * Deterministic hash function for consistent user assignment to A/B variants
 */
export function hashUserToVariant(
  userId: string,
  experimentId: string,
  trafficSplit: number = 0.5 // portion assigned to Variant B (e.g. 0.5 = 50% B, 50% A)
): 'A' | 'B' {
  const combined = `${userId}:${experimentId}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  
  const normalized = (Math.abs(hash) % 10000) / 10000;
  return normalized < trafficSplit ? 'B' : 'A';
}

/**
 * Calculates statistical significance / z-score between two conversion rates
 */
export function calculateStatisticalConfidence(
  impressionsA: number,
  conversionsA: number,
  impressionsB: number,
  conversionsB: number
): { zScore: number; confidencePercent: number; isSignificant: boolean } {
  if (impressionsA < 30 || impressionsB < 30) {
    return { zScore: 0, confidencePercent: 50, isSignificant: false };
  }

  const pA = conversionsA / impressionsA;
  const pB = conversionsB / impressionsB;
  const pPool = (conversionsA + conversionsB) / (impressionsA + impressionsB);

  const standardError = Math.sqrt(pPool * (1 - pPool) * ((1 / impressionsA) + (1 / impressionsB)));
  if (standardError === 0) {
    return { zScore: 0, confidencePercent: 50, isSignificant: false };
  }

  const zScore = (pB - pA) / standardError;
  
  // Normal cumulative distribution approximation
  const confidence = 0.5 * (1 + erf(Math.abs(zScore) / Math.SQRT2));
  const confidencePercent = Math.min(99.9, Math.round(confidence * 1000) / 10);
  const isSignificant = confidencePercent >= 95;

  return { zScore: Number(zScore.toFixed(3)), confidencePercent, isSignificant };
}

// Error function approximation
function erf(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return sign * y;
}
