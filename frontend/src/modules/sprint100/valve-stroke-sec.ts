export interface ValveStrokeSecParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface ValveStrokeSecReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'seconds';
}

/**
 * Prevents water-hammer surges during sector zoning.
 */
export function verifyValveStrokeSec(params: ValveStrokeSecParams): ValveStrokeSecReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid valve_stroke_sec_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 10 && normalizedValue <= 45,
    ceilingMargin: Number((45 - normalizedValue).toFixed(2)),
    unit: 'seconds',
  };
}
