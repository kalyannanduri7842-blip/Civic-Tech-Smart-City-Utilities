export interface SolarRooftopNocRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface SolarRooftopNocVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'days';
}

/**
 * Tracks civic building permit approvals within 15 days.
 */
export function checkSolarRooftopNoc(req: SolarRooftopNocRequest): SolarRooftopNocVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid solar_rooftop_noc_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 15,
    remainingBuffer: Number((15 - adjustedValue).toFixed(2)),
    unit: 'days',
  };
}
