export interface MainsPressurePsiRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface MainsPressurePsiVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'PSI';
}

/**
 * Detects burst mains pressure drops or pipe hammer spikes.
 */
export function checkMainsPressurePsi(req: MainsPressurePsiRequest): MainsPressurePsiVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid mains_pressure_psi_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 30 && adjustedValue <= 80,
    remainingBuffer: Number((80 - adjustedValue).toFixed(2)),
    unit: 'PSI',
  };
}
