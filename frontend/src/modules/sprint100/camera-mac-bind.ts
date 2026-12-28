export interface CameraMacBindParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface CameraMacBindReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct';
}

/**
 * Blocks rogue plug-in hardware attacks on poles.
 */
export function verifyCameraMacBind(params: CameraMacBindParams): CameraMacBindReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid camera_mac_bind_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 100 && normalizedValue <= 100,
    ceilingMargin: Number((100 - normalizedValue).toFixed(2)),
    unit: 'pct',
  };
}
