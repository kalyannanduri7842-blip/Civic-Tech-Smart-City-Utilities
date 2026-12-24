export interface GridFrequencyHzRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface GridFrequencyHzVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'Hz';
}

/**
 * Detects grid stability excursions outside [49.7, 50.3] Hz.
 */
export function checkGridFrequencyHz(req: GridFrequencyHzRequest): GridFrequencyHzVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid grid_frequency_hz_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 49.7 && adjustedValue <= 50.3,
    remainingBuffer: Number((50.3 - adjustedValue).toFixed(2)),
    unit: 'Hz',
  };
}
