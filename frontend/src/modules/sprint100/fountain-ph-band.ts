export interface FountainPhBandParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface FountainPhBandReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'ph';
}

/**
 * Prevents algae blooms & pump scaling cleanly.
 */
export function verifyFountainPhBand(params: FountainPhBandParams): FountainPhBandReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid fountain_ph_band_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 6.8 && normalizedValue <= 7.6,
    ceilingMargin: Number((7.6 - normalizedValue).toFixed(2)),
    unit: 'ph',
  };
}
