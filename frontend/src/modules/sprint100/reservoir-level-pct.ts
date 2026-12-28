export interface ReservoirLevelPctParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface ReservoirLevelPctReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_full';
}

/**
 * Avoids morning pressure starvation or overflow.
 */
export function verifyReservoirLevelPct(params: ReservoirLevelPctParams): ReservoirLevelPctReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid reservoir_level_pct_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 35 && normalizedValue <= 95,
    ceilingMargin: Number((95 - normalizedValue).toFixed(2)),
    unit: 'pct_full',
  };
}
