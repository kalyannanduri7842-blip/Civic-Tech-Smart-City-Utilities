import { verifyCompactorRouteKm } from '../../modules/sprint100/compactor-route-km';

describe('verifyCompactorRouteKm', () => {
  it('passes valid compactor_route_km_val inside [4, 42] km', () => {
    const res = verifyCompactorRouteKm({ subjectId: 'waste-100-a', measured: 23.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 42 and invalid inputs', () => {
    expect(verifyCompactorRouteKm({ subjectId: 'waste-100-b', measured: 51.5 }).passed).toBe(false);
    expect(() => verifyCompactorRouteKm({ subjectId: '', measured: 23.0 })).toThrow('subjectId');
    expect(() => verifyCompactorRouteKm({ subjectId: 'waste-100-c', measured: -3 })).toThrow('compactor_route_km_val');
  });
});
