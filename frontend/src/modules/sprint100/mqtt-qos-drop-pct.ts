export interface MqttQosDropPctParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface MqttQosDropPctReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_drop';
}

/**
 * Ensures clean AMI meter & pump state sync.
 */
export function verifyMqttQosDropPct(params: MqttQosDropPctParams): MqttQosDropPctReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid mqtt_qos_drop_pct_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 0.2,
    ceilingMargin: Number((0.2 - normalizedValue).toFixed(2)),
    unit: 'pct_drop',
  };
}
