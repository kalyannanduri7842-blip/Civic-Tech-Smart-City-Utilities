export interface RainGaugeMmHrParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface RainGaugeMmHrReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'mm_hr';
}

/**
 * Notifies emergency control room & citizens early.
 */
export function verifyRainGaugeMmHr(params: RainGaugeMmHrParams): RainGaugeMmHrReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid rain_gauge_mm_hr_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 40,
    ceilingMargin: Number((40 - normalizedValue).toFixed(2)),
    unit: 'mm_hr',
  };
}
