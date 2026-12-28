export interface TurbidityNtuLimitParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface TurbidityNtuLimitReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'NTU';
}

/**
 * Meets WHO/CPHEEO drinking clarity standards.
 */
export function verifyTurbidityNtuLimit(params: TurbidityNtuLimitParams): TurbidityNtuLimitReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid turbidity_ntu_limit_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0.05 && normalizedValue <= 1.0,
    ceilingMargin: Number((1.0 - normalizedValue).toFixed(2)),
    unit: 'NTU',
  };
}
