import { verifyHeapUsagePct } from '../../modules/sprint100/heap-usage-pct';

describe('verifyHeapUsagePct', () => {
  it('passes valid heap_usage_pct_val inside [10, 75] pct_heap', () => {
    const res = verifyHeapUsagePct({ subjectId: 'devops-100-a', measured: 42.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 75 and invalid inputs', () => {
    expect(verifyHeapUsagePct({ subjectId: 'devops-100-b', measured: 91.25 }).passed).toBe(false);
    expect(() => verifyHeapUsagePct({ subjectId: '', measured: 42.5 })).toThrow('subjectId');
    expect(() => verifyHeapUsagePct({ subjectId: 'devops-100-c', measured: -3 })).toThrow('heap_usage_pct_val');
  });
});
