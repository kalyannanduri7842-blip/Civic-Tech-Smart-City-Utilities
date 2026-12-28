export interface EwasteBinCountParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface EwasteBinCountReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'kiosks';
}

/**
 * Tracks hazardous battery & electronics collection.
 */
export function verifyEwasteBinCount(params: EwasteBinCountParams): EwasteBinCountReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid ewaste_bin_count_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 10,
    ceilingMargin: Number((10 - normalizedValue).toFixed(2)),
    unit: 'kiosks',
  };
}
