export function assessBusHeadwaySpacing(actualGapMin: number, scheduledHeadwayMin: number) {
  if (actualGapMin < 0 || scheduledHeadwayMin <= 0) throw new Error('Invalid headway parameters');
  const ratio = actualGapMin / scheduledHeadwayMin;
  if (ratio < 0.4) return 'BUNCHING_ALERT';
  if (ratio > 1.6) return 'SERVICE_GAP_ALERT';
  return 'ON_HEADWAY';
}
