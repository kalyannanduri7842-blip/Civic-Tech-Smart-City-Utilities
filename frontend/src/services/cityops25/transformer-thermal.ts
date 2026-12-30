export function checkTransformerThermal(oilTempCelsius: number, loadPct: number) {
  if (loadPct < 0) throw new Error('loadPct cannot be negative');
  if (oilTempCelsius >= 95 || loadPct >= 110) return 'EMERGENCY_SHED';
  if (oilTempCelsius >= 80 || loadPct >= 90) return 'COOLING_FAN_BOOST';
  return 'NOMINAL';
}
