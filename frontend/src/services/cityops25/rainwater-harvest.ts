export function estimateRainwaterCapture(roofAreaSqm: number, rainfallMm: number, runoffCoeff: number, tankCapacityLiters: number) {
  if (roofAreaSqm <= 0 || rainfallMm < 0 || runoffCoeff <= 0 || runoffCoeff > 1 || tankCapacityLiters <= 0) {
    throw new Error('Invalid rainwater parameters');
  }
  const potentialLiters = Number((roofAreaSqm * rainfallMm * runoffCoeff).toFixed(2));
  const capturedLiters = Math.min(tankCapacityLiters, potentialLiters);
  return { potentialLiters, capturedLiters, overflowLiters: Number((potentialLiters - capturedLiters).toFixed(2)) };
}
