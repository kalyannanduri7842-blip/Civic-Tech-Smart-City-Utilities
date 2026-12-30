export function canEvCompleteRoute(socPct: number, batteryKwh: number, routeKm: number, kwhPerKm: number): boolean {
  if (socPct < 0 || socPct > 100 || batteryKwh <= 0 || routeKm < 0 || kwhPerKm <= 0) throw new Error('Invalid EV telemetry');
  return (socPct / 100) * batteryKwh >= routeKm * kwhPerKm * 1.15;
}
