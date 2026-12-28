export interface HarmonicThdPctParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface HarmonicThdPctReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_thd';
}

/**
 * Prevents neutral overload on public fast chargers.
 */
export function verifyHarmonicThdPct(params: HarmonicThdPctParams): HarmonicThdPctReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid harmonic_thd_pct_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 5.0,
    ceilingMargin: Number((5.0 - normalizedValue).toFixed(2)),
    unit: 'pct_thd',
  };
}
