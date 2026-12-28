export interface EvPoleLoadKwParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface EvPoleLoadKwReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'kW';
}

/**
 * Prevents overloading legacy street-lamp circuits.
 */
export function verifyEvPoleLoadKw(params: EvPoleLoadKwParams): EvPoleLoadKwReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid ev_pole_load_kw_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 22,
    ceilingMargin: Number((22 - normalizedValue).toFixed(2)),
    unit: 'kW',
  };
}
