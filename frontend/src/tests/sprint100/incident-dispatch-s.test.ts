import { verifyIncidentDispatchS } from '../../modules/sprint100/incident-dispatch-s';

describe('verifyIncidentDispatchS', () => {
  it('passes valid incident_dispatch_s_val inside [5, 90] seconds', () => {
    const res = verifyIncidentDispatchS({ subjectId: 'emergency-100-a', measured: 47.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 90 and invalid inputs', () => {
    expect(verifyIncidentDispatchS({ subjectId: 'emergency-100-b', measured: 111.25 }).passed).toBe(false);
    expect(() => verifyIncidentDispatchS({ subjectId: '', measured: 47.5 })).toThrow('subjectId');
    expect(() => verifyIncidentDispatchS({ subjectId: 'emergency-100-c', measured: -3 })).toThrow('incident_dispatch_s_val');
  });
});
