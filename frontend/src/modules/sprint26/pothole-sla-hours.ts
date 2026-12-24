export interface PotholeSlaHoursRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface PotholeSlaHoursVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'hours';
}

/**
 * Tracks emergency road-hazard repair completion inside 48h.
 */
export function checkPotholeSlaHours(req: PotholeSlaHoursRequest): PotholeSlaHoursVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid pothole_sla_hours_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 48,
    remainingBuffer: Number((48 - adjustedValue).toFixed(2)),
    unit: 'hours',
  };
}
