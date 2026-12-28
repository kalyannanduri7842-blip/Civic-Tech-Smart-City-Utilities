export interface ApiGatewayRpsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface ApiGatewayRpsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'rps';
}

/**
 * Handles monsoon citizen outage check spikes.
 */
export function verifyApiGatewayRps(params: ApiGatewayRpsParams): ApiGatewayRpsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid api_gateway_rps_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 50 && normalizedValue <= 2000,
    ceilingMargin: Number((2000 - normalizedValue).toFixed(2)),
    unit: 'rps',
  };
}
