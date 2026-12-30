export function scoreBinCollectionTier(fillPct: number, hoursSincePickup: number, organicZone: boolean) {
  if (fillPct < 0 || fillPct > 100 || hoursSincePickup < 0) throw new Error('Invalid smart bin telemetry');
  const effective = fillPct + (organicZone && hoursSincePickup > 24 ? 15 : 0);
  if (effective >= 85) return 'IMMEDIATE_DISPATCH';
  if (effective >= 65) return 'SAME_DAY_ROUTE';
  return 'DEFER_NEXT_CYCLE';
}
