export interface AlertMqttLagRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface AlertMqttLagVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'ms';
}

/**
 * Monitors smart-city telemetry queue latency under 1000ms.
 */
export function checkAlertMqttLag(req: AlertMqttLagRequest): AlertMqttLagVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid alert_mqtt_lag_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 1000,
    remainingBuffer: Number((1000 - adjustedValue).toFixed(2)),
    unit: 'ms',
  };
}
