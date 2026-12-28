import { verifyEvBusSocPct } from '../../modules/sprint100/ev-bus-soc-pct';

describe('verifyEvBusSocPct', () => {
  it('passes valid ev_bus_soc_pct_val inside [60, 100] pct_soc', () => {
    const res = verifyEvBusSocPct({ subjectId: 'transit-100-a', measured: 80.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyEvBusSocPct({ subjectId: 'transit-100-b', measured: 110.0 }).passed).toBe(false);
    expect(() => verifyEvBusSocPct({ subjectId: '', measured: 80.0 })).toThrow('subjectId');
    expect(() => verifyEvBusSocPct({ subjectId: 'transit-100-c', measured: -3 })).toThrow('ev_bus_soc_pct_val');
  });
});
