export interface Pm25AqiThresholdRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface Pm25AqiThresholdVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'aqi';
}

/**
 * Issues public health advisories when AQI crosses bounds.
 */
export function checkPm25AqiThreshold(req: Pm25AqiThresholdRequest): Pm25AqiThresholdVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid pm25_aqi_threshold_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 150,
    remainingBuffer: Number((150 - adjustedValue).toFixed(2)),
    unit: 'aqi',
  };
}
