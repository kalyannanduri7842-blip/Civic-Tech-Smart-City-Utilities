export interface EdgeTlsCertDParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface EdgeTlsCertDReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'days_left';
}

/**
 * Eliminates dark telemetry blackouts on expiry.
 */
export function verifyEdgeTlsCertD(params: EdgeTlsCertDParams): EdgeTlsCertDReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid edge_tls_cert_d_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 20 && normalizedValue <= 365,
    ceilingMargin: Number((365 - normalizedValue).toFixed(2)),
    unit: 'days_left',
  };
}
