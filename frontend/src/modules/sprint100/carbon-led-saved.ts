export interface CarbonLedSavedParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface CarbonLedSavedReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_saved';
}

/**
 * Quantifies municipal streetlight green ROI.
 */
export function verifyCarbonLedSaved(params: CarbonLedSavedParams): CarbonLedSavedReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid carbon_led_saved_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 35 && normalizedValue <= 70,
    ceilingMargin: Number((70 - normalizedValue).toFixed(2)),
    unit: 'pct_saved',
  };
}
