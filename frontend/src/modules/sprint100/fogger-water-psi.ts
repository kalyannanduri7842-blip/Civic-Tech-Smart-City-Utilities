export interface FoggerWaterPsiParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface FoggerWaterPsiReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'PSI';
}

/**
 * Captures fine PM10 construction dust cleanly.
 */
export function verifyFoggerWaterPsi(params: FoggerWaterPsiParams): FoggerWaterPsiReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid fogger_water_psi_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 120 && normalizedValue <= 280,
    ceilingMargin: Number((280 - normalizedValue).toFixed(2)),
    unit: 'PSI',
  };
}
