import { verifyTimeseriesPartD } from '../../modules/sprint100/timeseries-part-d';

describe('verifyTimeseriesPartD', () => {
  it('passes valid timeseries_part_d_val inside [30, 90] days_hot', () => {
    const res = verifyTimeseriesPartD({ subjectId: 'db-100-a', measured: 60.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 90 and invalid inputs', () => {
    expect(verifyTimeseriesPartD({ subjectId: 'db-100-b', measured: 105.0 }).passed).toBe(false);
    expect(() => verifyTimeseriesPartD({ subjectId: '', measured: 60.0 })).toThrow('subjectId');
    expect(() => verifyTimeseriesPartD({ subjectId: 'db-100-c', measured: -3 })).toThrow('timeseries_part_d_val');
  });
});
