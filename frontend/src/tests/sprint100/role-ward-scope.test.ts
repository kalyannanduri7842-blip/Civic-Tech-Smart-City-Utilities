import { verifyRoleWardScope } from '../../modules/sprint100/role-ward-scope';

describe('verifyRoleWardScope', () => {
  it('passes valid role_ward_scope_val inside [1, 1] wards', () => {
    const res = verifyRoleWardScope({ subjectId: 'security-100-a', measured: 1.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1 and invalid inputs', () => {
    expect(verifyRoleWardScope({ subjectId: 'security-100-b', measured: 5.0 }).passed).toBe(false);
    expect(() => verifyRoleWardScope({ subjectId: '', measured: 1.0 })).toThrow('subjectId');
    expect(() => verifyRoleWardScope({ subjectId: 'security-100-c', measured: -3 })).toThrow('role_ward_scope_val');
  });
});
