export interface OutageSaidiMinParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface OutageSaidiMinReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'minutes';
}

/**
 * Key municipal electric grid reliability SAIDI KPI.
 */
export function verifyOutageSaidiMin(params: OutageSaidiMinParams): OutageSaidiMinReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid outage_saidi_min_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 45,
    ceilingMargin: Number((45 - normalizedValue).toFixed(2)),
    unit: 'minutes',
  };
}
