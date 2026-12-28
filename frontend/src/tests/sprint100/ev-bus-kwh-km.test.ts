import { verifyEvBusKwhKm } from '../../modules/sprint100/ev-bus-kwh-km';

describe('verifyEvBusKwhKm', () => {
  it('passes valid ev_bus_kwh_km_val inside [0.6, 1.35] kwh_km', () => {
    const res = verifyEvBusKwhKm({ subjectId: 'analytics-100-a', measured: 0.98 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1.35 and invalid inputs', () => {
    expect(verifyEvBusKwhKm({ subjectId: 'analytics-100-b', measured: 5.35 }).passed).toBe(false);
    expect(() => verifyEvBusKwhKm({ subjectId: '', measured: 0.98 })).toThrow('subjectId');
    expect(() => verifyEvBusKwhKm({ subjectId: 'analytics-100-c', measured: -3 })).toThrow('ev_bus_kwh_km_val');
  });
});
