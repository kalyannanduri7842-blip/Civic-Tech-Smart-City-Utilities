export function shouldReleaseEvCharger(minutesSinceReserved: number, vehiclePluggedIn: boolean): boolean {
  if (minutesSinceReserved < 0) return false;
  return !vehiclePluggedIn && minutesSinceReserved >= 15;
}
