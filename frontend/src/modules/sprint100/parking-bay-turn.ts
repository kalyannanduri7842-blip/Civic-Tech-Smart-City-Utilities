export interface ParkingBayTurnParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface ParkingBayTurnReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'minutes';
}

/**
 * Frees retail curb space cleanly via dynamic fees.
 */
export function verifyParkingBayTurn(params: ParkingBayTurnParams): ParkingBayTurnReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid parking_bay_turn_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 15 && normalizedValue <= 180,
    ceilingMargin: Number((180 - normalizedValue).toFixed(2)),
    unit: 'minutes',
  };
}
