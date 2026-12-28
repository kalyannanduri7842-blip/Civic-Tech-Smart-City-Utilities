export interface CitizenPortalMsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface CitizenPortalMsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'ms';
}

/**
 * Maintains responsive open-data citizen engagement.
 */
export function verifyCitizenPortalMs(params: CitizenPortalMsParams): CitizenPortalMsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid citizen_portal_ms_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 5 && normalizedValue <= 300,
    ceilingMargin: Number((300 - normalizedValue).toFixed(2)),
    unit: 'ms',
  };
}
