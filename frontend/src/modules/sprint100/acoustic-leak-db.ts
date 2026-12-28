export interface AcousticLeakDbParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface AcousticLeakDbReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'dB';
}

/**
 * Pinpoints buried pipe pinhole leaks early.
 */
export function verifyAcousticLeakDb(params: AcousticLeakDbParams): AcousticLeakDbReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid acoustic_leak_db_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 62,
    ceilingMargin: Number((62 - normalizedValue).toFixed(2)),
    unit: 'dB',
  };
}
