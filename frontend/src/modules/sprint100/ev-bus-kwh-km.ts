export interface EvBusKwhKmParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface EvBusKwhKmReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'kwh_km';
}

/**
 * Tracks electric fleet efficiency across corridors.
 */
export function verifyEvBusKwhKm(params: EvBusKwhKmParams): EvBusKwhKmReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid ev_bus_kwh_km_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0.6 && normalizedValue <= 1.35,
    ceilingMargin: Number((1.35 - normalizedValue).toFixed(2)),
    unit: 'kwh_km',
  };
}
