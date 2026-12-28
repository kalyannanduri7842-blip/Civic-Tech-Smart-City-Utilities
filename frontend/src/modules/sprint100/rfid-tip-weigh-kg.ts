export interface RfidTipWeighKgParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface RfidTipWeighKgReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'kg';
}

/**
 * Tracks accurate commercial waste billing tonnage.
 */
export function verifyRfidTipWeighKg(params: RfidTipWeighKgParams): RfidTipWeighKgReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid rfid_tip_weigh_kg_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 10 && normalizedValue <= 950,
    ceilingMargin: Number((950 - normalizedValue).toFixed(2)),
    unit: 'kg',
  };
}
