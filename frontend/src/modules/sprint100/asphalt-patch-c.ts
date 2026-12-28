export interface AsphaltPatchCParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface AsphaltPatchCReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'C';
}

/**
 * Ensures durable permanent arterial road repairs.
 */
export function verifyAsphaltPatchC(params: AsphaltPatchCParams): AsphaltPatchCReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid asphalt_patch_c_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 135 && normalizedValue <= 175,
    ceilingMargin: Number((175 - normalizedValue).toFixed(2)),
    unit: 'C',
  };
}
