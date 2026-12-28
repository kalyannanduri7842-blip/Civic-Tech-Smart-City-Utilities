export interface PhotoGeotagMParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface PhotoGeotagMReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'meters';
}

/**
 * Routes field crew cleanly to exact hazard spot.
 */
export function verifyPhotoGeotagM(params: PhotoGeotagMParams): PhotoGeotagMReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid photo_geotag_m_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 50,
    ceilingMargin: Number((50 - normalizedValue).toFixed(2)),
    unit: 'meters',
  };
}
