export interface HonkingHeatmapParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface HonkingHeatmapReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'bursts_hr';
}

/**
 * Evaluates adaptive signal timing calming efficacy.
 */
export function verifyHonkingHeatmap(params: HonkingHeatmapParams): HonkingHeatmapReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid honking_heatmap_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 20,
    ceilingMargin: Number((20 - normalizedValue).toFixed(2)),
    unit: 'bursts_hr',
  };
}
