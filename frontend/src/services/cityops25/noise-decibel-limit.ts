export function isNoiseOrdinanceViolation(decibels: number, hour24: number, industrialZone: boolean): boolean {
  if (decibels < 0 || hour24 < 0 || hour24 > 23) throw new Error('Invalid acoustic parameters');
  const night = hour24 >= 22 || hour24 < 6;
  const limit = industrialZone ? (night ? 70 : 75) : night ? 50 : 65;
  return decibels > limit;
}
