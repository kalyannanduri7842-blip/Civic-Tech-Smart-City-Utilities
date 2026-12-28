export interface HydrantFlowLpmParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface HydrantFlowLpmReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'lpm';
}

/**
 * Ensures fire-tender pressure readiness across wards.
 */
export function verifyHydrantFlowLpm(params: HydrantFlowLpmParams): HydrantFlowLpmReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid hydrant_flow_lpm_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1500 && normalizedValue <= 4500,
    ceilingMargin: Number((4500 - normalizedValue).toFixed(2)),
    unit: 'lpm',
  };
}
