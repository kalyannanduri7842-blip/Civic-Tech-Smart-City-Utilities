import { verifyWaterMeterRead } from '../../modules/sprint100/water-meter-read';

describe('verifyWaterMeterRead', () => {
  it('passes valid water_meter_read_val inside [97, 100] pct_read', () => {
    const res = verifyWaterMeterRead({ subjectId: 'billing-100-a', measured: 98.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyWaterMeterRead({ subjectId: 'billing-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyWaterMeterRead({ subjectId: '', measured: 98.5 })).toThrow('subjectId');
    expect(() => verifyWaterMeterRead({ subjectId: 'billing-100-c', measured: -3 })).toThrow('water_meter_read_val');
  });
});
