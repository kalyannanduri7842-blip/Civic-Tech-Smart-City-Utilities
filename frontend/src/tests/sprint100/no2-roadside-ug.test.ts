import { verifyNo2RoadsideUg } from '../../modules/sprint100/no2-roadside-ug';

describe('verifyNo2RoadsideUg', () => {
  it('passes valid no2_roadside_ug_val inside [0, 80] ug_m3', () => {
    const res = verifyNo2RoadsideUg({ subjectId: 'air-100-a', measured: 40.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 80 and invalid inputs', () => {
    expect(verifyNo2RoadsideUg({ subjectId: 'air-100-b', measured: 100.0 }).passed).toBe(false);
    expect(() => verifyNo2RoadsideUg({ subjectId: '', measured: 40.0 })).toThrow('subjectId');
    expect(() => verifyNo2RoadsideUg({ subjectId: 'air-100-c', measured: -3 })).toThrow('no2_roadside_ug_val');
  });
});
