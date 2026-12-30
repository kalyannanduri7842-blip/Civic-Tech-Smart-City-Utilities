import { describe, expect, it } from 'vitest';
import { calculateWaterTariffBill } from '../../services/cityops25/water-slab-tariff';

describe('calculateWaterTariffBill', () => {
  it('applies progressive lifeline and conservation water slabs', () => {
    expect(calculateWaterTariffBill(8)).toBe(32);
    expect(calculateWaterTariffBill(30)).toBe(242.5);
  });
});
