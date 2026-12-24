import { checkSprinklerSoilKpa } from '../../modules/sprint26/sprinkler-soil-kpa';

describe('checkSprinklerSoilKpa', () => {
  it('passes valid sprinkler_soil_kpa_val readings within [15, 55] kpa', () => {
    const res = checkSprinklerSoilKpa({ targetId: 'parks-26-a', reading: 35.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 55 and validates bounds', () => {
    expect(checkSprinklerSoilKpa({ targetId: 'parks-26-b', reading: 65.0 }).passed).toBe(false);
    expect(() => checkSprinklerSoilKpa({ targetId: '', reading: 35.0 })).toThrow('targetId');
    expect(() => checkSprinklerSoilKpa({ targetId: 'parks-26-c', reading: -2 })).toThrow('sprinkler_soil_kpa_val');
  });
});
