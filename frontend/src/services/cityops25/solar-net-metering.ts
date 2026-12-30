export function settleSolarNetMetering(importedKwh: number, exportedKwh: number, retailRate: number, feedInRate: number) {
  if ([importedKwh, exportedKwh, retailRate, feedInRate].some((n) => n < 0)) throw new Error('Values must be non-negative');
  const net = importedKwh - exportedKwh;
  if (net >= 0) {
    return { netImportKwh: net, creditCarryoverKwh: 0, amountDue: Number((net * retailRate).toFixed(2)) };
  }
  const surplus = Math.abs(net);
  return {
    netImportKwh: 0,
    creditCarryoverKwh: Number(surplus.toFixed(2)),
    amountDue: Number((-surplus * feedInRate).toFixed(2)),
  };
}
