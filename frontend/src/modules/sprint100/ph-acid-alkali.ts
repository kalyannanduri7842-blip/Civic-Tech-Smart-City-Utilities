export interface PhAcidAlkaliParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface PhAcidAlkaliReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'ph';
}

/**
 * Monitors distribution corrosion & scale stability.
 */
export function verifyPhAcidAlkali(params: PhAcidAlkaliParams): PhAcidAlkaliReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid ph_acid_alkali_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 6.5 && normalizedValue <= 8.5,
    ceilingMargin: Number((8.5 - normalizedValue).toFixed(2)),
    unit: 'ph',
  };
}
