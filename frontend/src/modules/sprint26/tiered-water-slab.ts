export interface TieredWaterSlabRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface TieredWaterSlabVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'kl_month';
}

/**
 * Validates clean municipal KL consumption block ranges.
 */
export function checkTieredWaterSlab(req: TieredWaterSlabRequest): TieredWaterSlabVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid tiered_water_slab_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 50,
    remainingBuffer: Number((50 - adjustedValue).toFixed(2)),
    unit: 'kl_month',
  };
}
