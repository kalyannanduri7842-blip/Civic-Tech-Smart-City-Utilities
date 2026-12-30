export function computeDynamicParkingRate(baseRate: number, occupancyPct: number): number {
  if (baseRate < 0 || occupancyPct < 0 || occupancyPct > 100) throw new Error('Invalid parking parameters');
  const mult = occupancyPct >= 92 ? 2.0 : occupancyPct >= 80 ? 1.5 : occupancyPct < 40 ? 0.8 : 1.0;
  return Number((baseRate * mult).toFixed(2));
}
