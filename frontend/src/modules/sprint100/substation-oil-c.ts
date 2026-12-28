export interface SubstationOilCParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface SubstationOilCReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'C';
}

/**
 * Prevents summer peak outage transformer trips.
 */
export function verifySubstationOilC(params: SubstationOilCParams): SubstationOilCReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid substation_oil_c_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 20 && normalizedValue <= 78,
    ceilingMargin: Number((78 - normalizedValue).toFixed(2)),
    unit: 'C',
  };
}
