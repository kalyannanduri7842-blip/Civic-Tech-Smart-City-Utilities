export function isValidSmartMeterSerial(serial: string): boolean {
  const clean = serial.trim();
  if (!/^\d{10,14}$/.test(clean)) return false;
  let sum = 0;
  let dbl = false;
  for (let i = clean.length - 1; i >= 0; i -= 1) {
    let d = Number(clean[i]);
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}
