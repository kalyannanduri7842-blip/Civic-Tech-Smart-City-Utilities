export interface BinUltrasonicFillRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface BinUltrasonicFillVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'pct_fill';
}

/**
 * Dispatches compactor trucks when bin reaches 75%-95%.
 */
export function checkBinUltrasonicFill(req: BinUltrasonicFillRequest): BinUltrasonicFillVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid bin_ultrasonic_fill_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 75 && adjustedValue <= 95,
    remainingBuffer: Number((95 - adjustedValue).toFixed(2)),
    unit: 'pct_fill',
  };
}
