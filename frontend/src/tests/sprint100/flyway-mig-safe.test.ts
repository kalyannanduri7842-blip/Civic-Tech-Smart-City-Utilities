import { verifyFlywayMigSafe } from '../../modules/sprint100/flyway-mig-safe';

describe('verifyFlywayMigSafe', () => {
  it('passes valid flyway_mig_safe_val inside [0, 0] locks', () => {
    const res = verifyFlywayMigSafe({ subjectId: 'db-100-a', measured: 0.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 0 and invalid inputs', () => {
    expect(verifyFlywayMigSafe({ subjectId: 'db-100-b', measured: 4.0 }).passed).toBe(false);
    expect(() => verifyFlywayMigSafe({ subjectId: '', measured: 0.0 })).toThrow('subjectId');
    expect(() => verifyFlywayMigSafe({ subjectId: 'db-100-c', measured: -3 })).toThrow('flyway_mig_safe_val');
  });
});
