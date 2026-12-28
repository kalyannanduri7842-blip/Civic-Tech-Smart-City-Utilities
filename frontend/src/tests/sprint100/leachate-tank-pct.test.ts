import { verifyLeachateTankPct } from '../../modules/sprint100/leachate-tank-pct';

describe('verifyLeachateTankPct', () => {
  it('passes valid leachate_tank_pct_val inside [10, 75] pct_full', () => {
    const res = verifyLeachateTankPct({ subjectId: 'waste-100-a', measured: 42.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 75 and invalid inputs', () => {
    expect(verifyLeachateTankPct({ subjectId: 'waste-100-b', measured: 91.25 }).passed).toBe(false);
    expect(() => verifyLeachateTankPct({ subjectId: '', measured: 42.5 })).toThrow('subjectId');
    expect(() => verifyLeachateTankPct({ subjectId: 'waste-100-c', measured: -3 })).toThrow('leachate_tank_pct_val');
  });
});
