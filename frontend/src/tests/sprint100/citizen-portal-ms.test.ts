import { verifyCitizenPortalMs } from '../../modules/sprint100/citizen-portal-ms';

describe('verifyCitizenPortalMs', () => {
  it('passes valid citizen_portal_ms_val inside [5, 300] ms', () => {
    const res = verifyCitizenPortalMs({ subjectId: 'analytics-100-a', measured: 152.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 300 and invalid inputs', () => {
    expect(verifyCitizenPortalMs({ subjectId: 'analytics-100-b', measured: 373.75 }).passed).toBe(false);
    expect(() => verifyCitizenPortalMs({ subjectId: '', measured: 152.5 })).toThrow('subjectId');
    expect(() => verifyCitizenPortalMs({ subjectId: 'analytics-100-c', measured: -3 })).toThrow('citizen_portal_ms_val');
  });
});
