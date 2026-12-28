export interface FireNocRenewalParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface FireNocRenewalReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'days_left';
}

/**
 * Maintains strict high-occupancy safety compliance.
 */
export function verifyFireNocRenewal(params: FireNocRenewalParams): FireNocRenewalReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid fire_noc_renewal_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 30 && normalizedValue <= 365,
    ceilingMargin: Number((365 - normalizedValue).toFixed(2)),
    unit: 'days_left',
  };
}
