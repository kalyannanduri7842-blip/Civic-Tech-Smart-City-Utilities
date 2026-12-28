export interface No2RoadsideUgParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface No2RoadsideUgReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'ug_m3';
}

/**
 * Guides odd-even or traffic signal flush timing.
 */
export function verifyNo2RoadsideUg(params: No2RoadsideUgParams): No2RoadsideUgReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid no2_roadside_ug_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 80,
    ceilingMargin: Number((80 - normalizedValue).toFixed(2)),
    unit: 'ug_m3',
  };
}
