import { verifyEdgeTlsCertD } from '../../modules/sprint100/edge-tls-cert-d';

describe('verifyEdgeTlsCertD', () => {
  it('passes valid edge_tls_cert_d_val inside [20, 365] days_left', () => {
    const res = verifyEdgeTlsCertD({ subjectId: 'security-100-a', measured: 192.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 365 and invalid inputs', () => {
    expect(verifyEdgeTlsCertD({ subjectId: 'security-100-b', measured: 451.25 }).passed).toBe(false);
    expect(() => verifyEdgeTlsCertD({ subjectId: '', measured: 192.5 })).toThrow('subjectId');
    expect(() => verifyEdgeTlsCertD({ subjectId: 'security-100-c', measured: -3 })).toThrow('edge_tls_cert_d_val');
  });
});
