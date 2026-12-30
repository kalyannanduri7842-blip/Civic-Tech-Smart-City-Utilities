export function isProbablePipeBurst(baselinePsi: number, currentPsi: number): boolean {
  if (baselinePsi <= 0 || currentPsi < 0) throw new Error('Invalid PSI readings');
  return currentPsi < 20 || ((baselinePsi - currentPsi) / baselinePsi) * 100 >= 30;
}
