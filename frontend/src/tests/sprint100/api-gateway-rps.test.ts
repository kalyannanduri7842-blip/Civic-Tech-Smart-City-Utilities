import { verifyApiGatewayRps } from '../../modules/sprint100/api-gateway-rps';

describe('verifyApiGatewayRps', () => {
  it('passes valid api_gateway_rps_val inside [50, 2000] rps', () => {
    const res = verifyApiGatewayRps({ subjectId: 'devops-100-a', measured: 1025.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 2000 and invalid inputs', () => {
    expect(verifyApiGatewayRps({ subjectId: 'devops-100-b', measured: 2487.5 }).passed).toBe(false);
    expect(() => verifyApiGatewayRps({ subjectId: '', measured: 1025.0 })).toThrow('subjectId');
    expect(() => verifyApiGatewayRps({ subjectId: 'devops-100-c', measured: -3 })).toThrow('api_gateway_rps_val');
  });
});
