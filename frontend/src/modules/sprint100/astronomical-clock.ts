export interface AstronomicalClockParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface AstronomicalClockReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'mins_off';
}

/**
 * Eliminates daytime wasted lamp electricity burn.
 */
export function verifyAstronomicalClock(params: AstronomicalClockParams): AstronomicalClockReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid astronomical_clock_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 4,
    ceilingMargin: Number((4 - normalizedValue).toFixed(2)),
    unit: 'mins_off',
  };
}
