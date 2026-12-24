export interface SegregationAuditRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface SegregationAuditVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'pct';
}

/**
 * Tracks household source segregation compliance >=80%.
 */
export function checkSegregationAudit(req: SegregationAuditRequest): SegregationAuditVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid segregation_audit_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 80 && adjustedValue <= 100,
    remainingBuffer: Number((100 - adjustedValue).toFixed(2)),
    unit: 'pct',
  };
}
