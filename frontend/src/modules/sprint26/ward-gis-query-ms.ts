export interface WardGisQueryMsRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface WardGisQueryMsVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'ms';
}

/**
 * Keeps civic map heatmap queries under 250ms.
 */
export function checkWardGisQueryMs(req: WardGisQueryMsRequest): WardGisQueryMsVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid ward_gis_query_ms_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 2 && adjustedValue <= 250,
    remainingBuffer: Number((250 - adjustedValue).toFixed(2)),
    unit: 'ms',
  };
}
