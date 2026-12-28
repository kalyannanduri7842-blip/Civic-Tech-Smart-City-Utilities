export interface SlaBreachRateParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface SlaBreachRateReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_breach';
}

/**
 * Core commissioner weekly governance dashboard KPI.
 */
export function verifySlaBreachRate(params: SlaBreachRateParams): SlaBreachRateReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid sla_breach_rate_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 4,
    ceilingMargin: Number((4 - normalizedValue).toFixed(2)),
    unit: 'pct_breach',
  };
}
