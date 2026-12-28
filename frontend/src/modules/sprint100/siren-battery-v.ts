export interface SirenBatteryVParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface SirenBatteryVReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'volts';
}

/**
 * Checks solar backup sirens before cyclone season.
 */
export function verifySirenBatteryV(params: SirenBatteryVParams): SirenBatteryVReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid siren_battery_v_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 24.2 && normalizedValue <= 28.8,
    ceilingMargin: Number((28.8 - normalizedValue).toFixed(2)),
    unit: 'volts',
  };
}
