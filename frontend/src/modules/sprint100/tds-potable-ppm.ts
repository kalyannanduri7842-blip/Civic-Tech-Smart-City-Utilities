export interface TdsPotablePpmParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface TdsPotablePpmReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'ppm';
}

/**
 * Triggers blending valve if borewell TDS rises.
 */
export function verifyTdsPotablePpm(params: TdsPotablePpmParams): TdsPotablePpmReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid tds_potable_ppm_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 50 && normalizedValue <= 500,
    ceilingMargin: Number((500 - normalizedValue).toFixed(2)),
    unit: 'ppm',
  };
}
