import { verifyBackupRestoreM } from '../../modules/sprint100/backup-restore-m';

describe('verifyBackupRestoreM', () => {
  it('passes valid backup_restore_m_val inside [2, 30] minutes', () => {
    const res = verifyBackupRestoreM({ subjectId: 'devops-100-a', measured: 16.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 30 and invalid inputs', () => {
    expect(verifyBackupRestoreM({ subjectId: 'devops-100-b', measured: 37.0 }).passed).toBe(false);
    expect(() => verifyBackupRestoreM({ subjectId: '', measured: 16.0 })).toThrow('subjectId');
    expect(() => verifyBackupRestoreM({ subjectId: 'devops-100-c', measured: -3 })).toThrow('backup_restore_m_val');
  });
});
