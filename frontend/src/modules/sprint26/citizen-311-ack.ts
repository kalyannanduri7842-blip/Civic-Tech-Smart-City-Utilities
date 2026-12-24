export interface Citizen311AckRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface Citizen311AckVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'mins';
}

/**
 * Ensures municipal 311 tickets receive owner assignment <2h.
 */
export function checkCitizen311Ack(req: Citizen311AckRequest): Citizen311AckVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid citizen_311_ack_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 120,
    remainingBuffer: Number((120 - adjustedValue).toFixed(2)),
    unit: 'mins',
  };
}
