export function assessHydrantReadiness(staticPsi: number, flowGpm: number, valveOperable: boolean) {
  if (staticPsi < 0 || flowGpm < 0) throw new Error('Invalid hydrant gauge reading');
  if (!valveOperable || staticPsi < 20) return 'OUT_OF_SERVICE';
  if (staticPsi >= 50 && flowGpm >= 1000) return 'NFPA_PASS';
  return 'LOW_FLOW';
}
