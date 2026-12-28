import { verifySirenBatteryV } from '../../modules/sprint100/siren-battery-v';

describe('verifySirenBatteryV', () => {
  it('passes valid siren_battery_v_val inside [24.2, 28.8] volts', () => {
    const res = verifySirenBatteryV({ subjectId: 'emergency-100-a', measured: 26.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 28.8 and invalid inputs', () => {
    expect(verifySirenBatteryV({ subjectId: 'emergency-100-b', measured: 32.8 }).passed).toBe(false);
    expect(() => verifySirenBatteryV({ subjectId: '', measured: 26.5 })).toThrow('subjectId');
    expect(() => verifySirenBatteryV({ subjectId: 'emergency-100-c', measured: -3 })).toThrow('siren_battery_v_val');
  });
});
