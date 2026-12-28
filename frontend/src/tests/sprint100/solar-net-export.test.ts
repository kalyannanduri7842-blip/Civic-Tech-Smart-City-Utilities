import { verifySolarNetExport } from '../../modules/sprint100/solar-net-export';

describe('verifySolarNetExport', () => {
  it('passes valid solar_net_export_val inside [98, 100] pct', () => {
    const res = verifySolarNetExport({ subjectId: 'power-100-a', measured: 99.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifySolarNetExport({ subjectId: 'power-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifySolarNetExport({ subjectId: '', measured: 99.0 })).toThrow('subjectId');
    expect(() => verifySolarNetExport({ subjectId: 'power-100-c', measured: -3 })).toThrow('solar_net_export_val');
  });
});
