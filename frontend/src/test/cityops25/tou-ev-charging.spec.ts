import { describe, expect, it } from 'vitest';
import { priceEvChargingSession } from '../../services/cityops25/tou-ev-charging';

describe('priceEvChargingSession', () => {
  it('applies off-peak overnight discount vs evening peak surcharge', () => {
    expect(priceEvChargingSession(23, 10)).toBe(42);
    expect(priceEvChargingSession(19, 10)).toBe(115);
  });
});
