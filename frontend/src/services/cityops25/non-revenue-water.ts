export function analyzeNonRevenueWater(systemInputKl: number, billedAuthorizedKl: number) {
  if (systemInputKl <= 0 || billedAuthorizedKl < 0 || billedAuthorizedKl > systemInputKl) {
    throw new Error('Invalid DMA water volumes');
  }
  const lossPct = Number((((systemInputKl - billedAuthorizedKl) / systemInputKl) * 100).toFixed(2));
  return { lossPct, leakInvestigationRequired: lossPct > 20 };
}
