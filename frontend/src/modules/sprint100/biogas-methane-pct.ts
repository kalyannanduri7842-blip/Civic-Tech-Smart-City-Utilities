export interface BiogasMethanePctParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface BiogasMethanePctReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_ch4';
}

/**
 * Feeds clean CNG city buses from organic scrap.
 */
export function verifyBiogasMethanePct(params: BiogasMethanePctParams): BiogasMethanePctReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid biogas_methane_pct_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 55 && normalizedValue <= 80,
    ceilingMargin: Number((80 - normalizedValue).toFixed(2)),
    unit: 'pct_ch4',
  };
}
