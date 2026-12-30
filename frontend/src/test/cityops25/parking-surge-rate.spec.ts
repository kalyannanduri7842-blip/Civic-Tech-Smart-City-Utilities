import { describe, expect, it } from 'vitest';
import { computeDynamicParkingRate } from '../../services/cityops25/parking-surge-rate';

describe('computeDynamicParkingRate', () => {
  it('scales parking rates based on real-time curb occupancy', () => {
    expect(computeDynamicParkingRate(50, 25)).toBe(40);
    expect(computeDynamicParkingRate(50, 95)).toBe(100);
  });
});
