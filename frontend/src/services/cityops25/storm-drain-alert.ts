export function evaluateCulvertDepth(waterDepthCm: number, culvertHeightCm: number) {
  if (waterDepthCm < 0 || culvertHeightCm <= 0) throw new Error('Invalid culvert dimensions');
  const ratio = waterDepthCm / culvertHeightCm;
  if (ratio >= 0.9) return 'FLASH_FLOOD_EMERGENCY';
  if (ratio >= 0.75) return 'SURCHARGE_WARNING';
  if (ratio >= 0.5) return 'WATCH';
  return 'NORMAL';
}
