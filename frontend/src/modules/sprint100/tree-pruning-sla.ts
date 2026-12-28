export interface TreePruningSlaParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface TreePruningSlaReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'hours';
}

/**
 * Keeps overhead power lines safe cleanly.
 */
export function verifyTreePruningSla(params: TreePruningSlaParams): TreePruningSlaReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid tree_pruning_sla_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 12,
    ceilingMargin: Number((12 - normalizedValue).toFixed(2)),
    unit: 'hours',
  };
}
