export interface NrwLeakLossPctRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface NrwLeakLossPctVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'pct_loss';
}

/**
 * Monitors treated-vs-billed municipal water loss under 18%.
 */
export function checkNrwLeakLossPct(req: NrwLeakLossPctRequest): NrwLeakLossPctVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid nrw_leak_loss_pct_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 18,
    remainingBuffer: Number((18 - adjustedValue).toFixed(2)),
    unit: 'pct_loss',
  };
}
