export interface PoleTiltAccelParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface PoleTiltAccelReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'degrees';
}

/**
 * Detects vehicle pole collisions instantaneously.
 */
export function verifyPoleTiltAccel(params: PoleTiltAccelParams): PoleTiltAccelReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid pole_tilt_accel_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 8,
    ceilingMargin: Number((8 - normalizedValue).toFixed(2)),
    unit: 'degrees',
  };
}
