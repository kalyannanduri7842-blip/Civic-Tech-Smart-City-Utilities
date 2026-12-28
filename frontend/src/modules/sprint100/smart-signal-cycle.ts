export interface SmartSignalCycleParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface SmartSignalCycleReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'seconds';
}

/**
 * Reduces urban idling wait & junction tailbacks.
 */
export function verifySmartSignalCycle(params: SmartSignalCycleParams): SmartSignalCycleReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid smart_signal_cycle_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 30 && normalizedValue <= 120,
    ceilingMargin: Number((120 - normalizedValue).toFixed(2)),
    unit: 'seconds',
  };
}
