import { checkSolarRooftopNoc } from '../../modules/sprint26/solar-rooftop-noc';

describe('checkSolarRooftopNoc', () => {
  it('passes valid solar_rooftop_noc_val readings within [1, 15] days', () => {
    const res = checkSolarRooftopNoc({ targetId: 'permits-26-a', reading: 8.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 15 and validates bounds', () => {
    expect(checkSolarRooftopNoc({ targetId: 'permits-26-b', reading: 19.0 }).passed).toBe(false);
    expect(() => checkSolarRooftopNoc({ targetId: '', reading: 8.0 })).toThrow('targetId');
    expect(() => checkSolarRooftopNoc({ targetId: 'permits-26-c', reading: -2 })).toThrow('solar_rooftop_noc_val');
  });
});
