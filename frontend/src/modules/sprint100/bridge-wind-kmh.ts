export interface BridgeWindKmhParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface BridgeWindKmhReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'kmh';
}

/**
 * Automates variable message sign safety diversion.
 */
export function verifyBridgeWindKmh(params: BridgeWindKmhParams): BridgeWindKmhReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid bridge_wind_kmh_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 85,
    ceilingMargin: Number((85 - normalizedValue).toFixed(2)),
    unit: 'kmh',
  };
}
