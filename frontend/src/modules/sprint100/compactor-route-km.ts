export interface CompactorRouteKmParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface CompactorRouteKmReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'km';
}

/**
 * Cuts municipal diesel waste-haulage emissions.
 */
export function verifyCompactorRouteKm(params: CompactorRouteKmParams): CompactorRouteKmReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid compactor_route_km_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 4 && normalizedValue <= 42,
    ceilingMargin: Number((42 - normalizedValue).toFixed(2)),
    unit: 'km',
  };
}
