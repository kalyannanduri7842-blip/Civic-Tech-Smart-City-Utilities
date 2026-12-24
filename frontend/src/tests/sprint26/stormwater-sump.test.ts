import { checkStormwaterSump } from '../../modules/sprint26/stormwater-sump';

describe('checkStormwaterSump', () => {
  it('passes valid stormwater_sump_val readings within [0, 45] cm_level', () => {
    const res = checkStormwaterSump({ targetId: 'drainage-26-a', reading: 22.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 45 and validates bounds', () => {
    expect(checkStormwaterSump({ targetId: 'drainage-26-b', reading: 56.25 }).passed).toBe(false);
    expect(() => checkStormwaterSump({ targetId: '', reading: 22.5 })).toThrow('targetId');
    expect(() => checkStormwaterSump({ targetId: 'drainage-26-c', reading: -2 })).toThrow('stormwater_sump_val');
  });
});
