import { verifyLedDriverHours } from '../../modules/sprint100/led-driver-hours';

describe('verifyLedDriverHours', () => {
  it('passes valid led_driver_hours_val inside [0, 45000] hours', () => {
    const res = verifyLedDriverHours({ subjectId: 'lighting-100-a', measured: 22500.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 45000 and invalid inputs', () => {
    expect(verifyLedDriverHours({ subjectId: 'lighting-100-b', measured: 56250.0 }).passed).toBe(false);
    expect(() => verifyLedDriverHours({ subjectId: '', measured: 22500.0 })).toThrow('subjectId');
    expect(() => verifyLedDriverHours({ subjectId: 'lighting-100-c', measured: -3 })).toThrow('led_driver_hours_val');
  });
});
