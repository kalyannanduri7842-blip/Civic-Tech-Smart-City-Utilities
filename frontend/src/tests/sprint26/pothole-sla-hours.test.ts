import { checkPotholeSlaHours } from '../../modules/sprint26/pothole-sla-hours';

describe('checkPotholeSlaHours', () => {
  it('passes valid pothole_sla_hours_val readings within [1, 48] hours', () => {
    const res = checkPotholeSlaHours({ targetId: 'roads-26-a', reading: 24.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 48 and validates bounds', () => {
    expect(checkPotholeSlaHours({ targetId: 'roads-26-b', reading: 59.75 }).passed).toBe(false);
    expect(() => checkPotholeSlaHours({ targetId: '', reading: 24.5 })).toThrow('targetId');
    expect(() => checkPotholeSlaHours({ targetId: 'roads-26-c', reading: -2 })).toThrow('pothole_sla_hours_val');
  });
});
