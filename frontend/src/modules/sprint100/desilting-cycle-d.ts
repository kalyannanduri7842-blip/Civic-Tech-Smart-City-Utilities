export interface DesiltingCycleDParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface DesiltingCycleDReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'days';
}

/**
 * Clears ward culverts cleanly before rain peak.
 */
export function verifyDesiltingCycleD(params: DesiltingCycleDParams): DesiltingCycleDReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid desilting_cycle_d_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 90,
    ceilingMargin: Number((90 - normalizedValue).toFixed(2)),
    unit: 'days',
  };
}
