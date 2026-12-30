export function checkScadaLiveness(lastSeenEpochSec: number, nowEpochSec: number) {
  if (nowEpochSec < lastSeenEpochSec) return 'CLOCK_SKEW_WARN';
  const age = nowEpochSec - lastSeenEpochSec;
  if (age > 300) return 'OFFLINE';
  if (age > 90) return 'DELAYED';
  return 'ONLINE';
}
