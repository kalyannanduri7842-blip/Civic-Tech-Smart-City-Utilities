export function priceEvChargingSession(hour24: number, kwh: number): number {
  if (hour24 < 0 || hour24 > 23 || kwh < 0) throw new Error('Invalid TOU params');
  const rate = hour24 >= 17 && hour24 < 21 ? 11.5 : hour24 >= 22 || hour24 < 6 ? 4.2 : 7.0;
  return Number((kwh * rate).toFixed(2));
}
