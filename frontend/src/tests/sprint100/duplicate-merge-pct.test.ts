import { verifyDuplicateMergePct } from '../../modules/sprint100/duplicate-merge-pct';

describe('verifyDuplicateMergePct', () => {
  it('passes valid duplicate_merge_pct_val inside [75, 100] pct_dedupe', () => {
    const res = verifyDuplicateMergePct({ subjectId: 'tickets-100-a', measured: 87.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyDuplicateMergePct({ subjectId: 'tickets-100-b', measured: 106.25 }).passed).toBe(false);
    expect(() => verifyDuplicateMergePct({ subjectId: '', measured: 87.5 })).toThrow('subjectId');
    expect(() => verifyDuplicateMergePct({ subjectId: 'tickets-100-c', measured: -3 })).toThrow('duplicate_merge_pct_val');
  });
});
