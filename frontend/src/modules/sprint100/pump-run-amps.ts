export interface PumpRunAmpsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface PumpRunAmpsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'amps';
}

/**
 * Prevents burned pump coils during cloudbursts.
 */
export function verifyPumpRunAmps(params: PumpRunAmpsParams): PumpRunAmpsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid pump_run_amps_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 5 && normalizedValue <= 45,
    ceilingMargin: Number((45 - normalizedValue).toFixed(2)),
    unit: 'amps',
  };
}
