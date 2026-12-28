export interface BridgeStrainUeParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface BridgeStrainUeReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'microstrain';
}

/**
 * Provides continuous structural health telemetry.
 */
export function verifyBridgeStrainUe(params: BridgeStrainUeParams): BridgeStrainUeReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid bridge_strain_ue_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 10 && normalizedValue <= 450,
    ceilingMargin: Number((450 - normalizedValue).toFixed(2)),
    unit: 'microstrain',
  };
}
