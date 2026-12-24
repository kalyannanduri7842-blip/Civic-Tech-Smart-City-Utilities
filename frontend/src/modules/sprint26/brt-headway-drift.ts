export interface BrtHeadwayDriftRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface BrtHeadwayDriftVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'mins_dev';
}

/**
 * Keeps peak corridor bus bunching variance inside 4 mins.
 */
export function checkBrtHeadwayDrift(req: BrtHeadwayDriftRequest): BrtHeadwayDriftVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid brt_headway_drift_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 4,
    remainingBuffer: Number((4 - adjustedValue).toFixed(2)),
    unit: 'mins_dev',
  };
}
