export interface SoilEcTurfParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface SoilEcTurfReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'dS_per_m';
}

/**
 * Protects urban greenbelt lawns from salt buildup.
 */
export function verifySoilEcTurf(params: SoilEcTurfParams): SoilEcTurfReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid soil_ec_turf_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0.1 && normalizedValue <= 1.8,
    ceilingMargin: Number((1.8 - normalizedValue).toFixed(2)),
    unit: 'dS_per_m',
  };
}
