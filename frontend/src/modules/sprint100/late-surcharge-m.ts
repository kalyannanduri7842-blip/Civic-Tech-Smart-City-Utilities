export interface LateSurchargeMParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface LateSurchargeMReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_mo';
}

/**
 * Enforces fair transparent municipal billing math.
 */
export function verifyLateSurchargeM(params: LateSurchargeMParams): LateSurchargeMReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid late_surcharge_m_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 1.5,
    ceilingMargin: Number((1.5 - normalizedValue).toFixed(2)),
    unit: 'pct_mo',
  };
}
