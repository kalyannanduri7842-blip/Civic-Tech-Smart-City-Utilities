export interface ResidualChlorineRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface ResidualChlorineVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'mg_per_l';
}

/**
 * Maintains safe residual chlorine between 0.2 and 1.5 mg/L.
 */
export function checkResidualChlorine(req: ResidualChlorineRequest): ResidualChlorineVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid residual_chlorine_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0.2 && adjustedValue <= 1.5,
    remainingBuffer: Number((1.5 - adjustedValue).toFixed(2)),
    unit: 'mg_per_l',
  };
}
