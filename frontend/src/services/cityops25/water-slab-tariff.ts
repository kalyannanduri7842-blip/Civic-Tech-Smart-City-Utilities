export function calculateWaterTariffBill(kiloliters: number): number {
  if (kiloliters < 0) throw new Error('Consumption cannot be negative');
  let rem = kiloliters;
  let total = 0;
  if (rem > 25) {
    total += (rem - 25) * 15;
    rem = 25;
  }
  if (rem > 10) {
    total += (rem - 10) * 8.5;
    rem = 10;
  }
  total += rem * 4;
  return Number(total.toFixed(2));
}
