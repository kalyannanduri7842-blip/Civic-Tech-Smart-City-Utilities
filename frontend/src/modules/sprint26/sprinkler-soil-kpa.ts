export interface SprinklerSoilKpaRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface SprinklerSoilKpaVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'kpa';
}

/**
 * Halts municipal park watering once turf exceeds capacity.
 */
export function checkSprinklerSoilKpa(req: SprinklerSoilKpaRequest): SprinklerSoilKpaVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid sprinkler_soil_kpa_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 15 && adjustedValue <= 55,
    remainingBuffer: Number((55 - adjustedValue).toFixed(2)),
    unit: 'kpa',
  };
}
