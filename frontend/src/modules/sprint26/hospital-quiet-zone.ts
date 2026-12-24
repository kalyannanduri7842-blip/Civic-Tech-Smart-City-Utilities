export interface HospitalQuietZoneRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface HospitalQuietZoneVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'dBA';
}

/**
 * Enforces 55 dBA hospital perimeter acoustic compliance.
 */
export function checkHospitalQuietZone(req: HospitalQuietZoneRequest): HospitalQuietZoneVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid hospital_quiet_zone_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 25 && adjustedValue <= 55,
    remainingBuffer: Number((55 - adjustedValue).toFixed(2)),
    unit: 'dBA',
  };
}
