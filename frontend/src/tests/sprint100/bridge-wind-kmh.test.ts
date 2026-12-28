import { verifyBridgeWindKmh } from '../../modules/sprint100/bridge-wind-kmh';

describe('verifyBridgeWindKmh', () => {
  it('passes valid bridge_wind_kmh_val inside [0, 85] kmh', () => {
    const res = verifyBridgeWindKmh({ subjectId: 'roads-100-a', measured: 42.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 85 and invalid inputs', () => {
    expect(verifyBridgeWindKmh({ subjectId: 'roads-100-b', measured: 106.25 }).passed).toBe(false);
    expect(() => verifyBridgeWindKmh({ subjectId: '', measured: 42.5 })).toThrow('subjectId');
    expect(() => verifyBridgeWindKmh({ subjectId: 'roads-100-c', measured: -3 })).toThrow('bridge_wind_kmh_val');
  });
});
