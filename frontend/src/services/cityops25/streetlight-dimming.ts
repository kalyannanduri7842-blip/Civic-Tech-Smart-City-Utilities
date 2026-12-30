export function computeStreetlightLuminancePct(hour24: number, motionDetected: boolean): number {
  if (!Number.isInteger(hour24) || hour24 < 0 || hour24 > 23) throw new Error('Hour must be 0..23');
  if (hour24 >= 6 && hour24 < 18) return 0;
  if (hour24 >= 18) return 100;
  return motionDetected ? 100 : 60;
}
