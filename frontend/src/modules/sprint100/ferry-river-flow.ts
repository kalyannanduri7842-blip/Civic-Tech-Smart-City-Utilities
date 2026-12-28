export interface FerryRiverFlowParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface FerryRiverFlowReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'm_per_s';
}

/**
 * Guards monsoon inland water transit passenger safety.
 */
export function verifyFerryRiverFlow(params: FerryRiverFlowParams): FerryRiverFlowReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid ferry_river_flow_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0.1 && normalizedValue <= 3.5,
    ceilingMargin: Number((3.5 - normalizedValue).toFixed(2)),
    unit: 'm_per_s',
  };
}
