import { verifyMethaneLandfill } from '../../modules/sprint100/methane-landfill';

describe('verifyMethaneLandfill', () => {
  it('passes valid methane_landfill_val inside [60, 100] pct', () => {
    const res = verifyMethaneLandfill({ subjectId: 'air-100-a', measured: 80.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyMethaneLandfill({ subjectId: 'air-100-b', measured: 110.0 }).passed).toBe(false);
    expect(() => verifyMethaneLandfill({ subjectId: '', measured: 80.0 })).toThrow('subjectId');
    expect(() => verifyMethaneLandfill({ subjectId: 'air-100-c', measured: -3 })).toThrow('methane_landfill_val');
  });
});
