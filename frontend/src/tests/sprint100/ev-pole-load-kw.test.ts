import { verifyEvPoleLoadKw } from '../../modules/sprint100/ev-pole-load-kw';

describe('verifyEvPoleLoadKw', () => {
  it('passes valid ev_pole_load_kw_val inside [1, 22] kW', () => {
    const res = verifyEvPoleLoadKw({ subjectId: 'power-100-a', measured: 11.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 22 and invalid inputs', () => {
    expect(verifyEvPoleLoadKw({ subjectId: 'power-100-b', measured: 27.25 }).passed).toBe(false);
    expect(() => verifyEvPoleLoadKw({ subjectId: '', measured: 11.5 })).toThrow('subjectId');
    expect(() => verifyEvPoleLoadKw({ subjectId: 'power-100-c', measured: -3 })).toThrow('ev_pole_load_kw_val');
  });
});
