export interface HeapUsagePctParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface HeapUsagePctReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_heap';
}

/**
 * Leaves comfortable GC headroom during storms.
 */
export function verifyHeapUsagePct(params: HeapUsagePctParams): HeapUsagePctReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid heap_usage_pct_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 10 && normalizedValue <= 75,
    ceilingMargin: Number((75 - normalizedValue).toFixed(2)),
    unit: 'pct_heap',
  };
}
