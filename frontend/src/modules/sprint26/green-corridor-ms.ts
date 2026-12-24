export interface GreenCorridorMsRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface GreenCorridorMsVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'ms';
}

/**
 * Measures smart-intersection green-wave switch latency.
 */
export function checkGreenCorridorMs(req: GreenCorridorMsRequest): GreenCorridorMsVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid green_corridor_ms_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 50 && adjustedValue <= 900,
    remainingBuffer: Number((900 - adjustedValue).toFixed(2)),
    unit: 'ms',
  };
}
