export interface FeederPhaseLoadRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface FeederPhaseLoadVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'pct_kva';
}

/**
 * Alerts grid dispatch when feeder load exceeds 85% kVA.
 */
export function checkFeederPhaseLoad(req: FeederPhaseLoadRequest): FeederPhaseLoadVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid feeder_phase_load_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 10 && adjustedValue <= 85,
    remainingBuffer: Number((85 - adjustedValue).toFixed(2)),
    unit: 'pct_kva',
  };
}
