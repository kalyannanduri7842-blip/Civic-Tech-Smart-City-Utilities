import { checkTieredWaterSlab } from '../../modules/sprint26/tiered-water-slab';

describe('checkTieredWaterSlab', () => {
  it('passes valid tiered_water_slab_val readings within [0, 50] kl_month', () => {
    const res = checkTieredWaterSlab({ targetId: 'billing-26-a', reading: 25.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 50 and validates bounds', () => {
    expect(checkTieredWaterSlab({ targetId: 'billing-26-b', reading: 62.5 }).passed).toBe(false);
    expect(() => checkTieredWaterSlab({ targetId: '', reading: 25.0 })).toThrow('targetId');
    expect(() => checkTieredWaterSlab({ targetId: 'billing-26-c', reading: -2 })).toThrow('tiered_water_slab_val');
  });
});
