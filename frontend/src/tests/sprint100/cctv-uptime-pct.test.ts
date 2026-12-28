import { verifyCctvUptimePct } from '../../modules/sprint100/cctv-uptime-pct';

describe('verifyCctvUptimePct', () => {
  it('passes valid cctv_uptime_pct_val inside [98, 100] pct', () => {
    const res = verifyCctvUptimePct({ subjectId: 'security-100-a', measured: 99.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyCctvUptimePct({ subjectId: 'security-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyCctvUptimePct({ subjectId: '', measured: 99.0 })).toThrow('subjectId');
    expect(() => verifyCctvUptimePct({ subjectId: 'security-100-c', measured: -3 })).toThrow('cctv_uptime_pct_val');
  });
});
