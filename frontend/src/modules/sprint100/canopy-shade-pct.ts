export interface CanopyShadePctParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface CanopyShadePctReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_cover';
}

/**
 * Guides annual municipal avenue planting targets.
 */
export function verifyCanopyShadePct(params: CanopyShadePctParams): CanopyShadePctReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid canopy_shade_pct_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 25 && normalizedValue <= 80,
    ceilingMargin: Number((80 - normalizedValue).toFixed(2)),
    unit: 'pct_cover',
  };
}
