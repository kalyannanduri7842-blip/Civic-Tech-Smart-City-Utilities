export interface MeterTamperMagParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface MeterTamperMagReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'alerts';
}

/**
 * Detects commercial water-theft tamper events.
 */
export function verifyMeterTamperMag(params: MeterTamperMagParams): MeterTamperMagReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid meter_tamper_mag_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 0,
    ceilingMargin: Number((0 - normalizedValue).toFixed(2)),
    unit: 'alerts',
  };
}
