import { checkCitizenPiiRedact } from '../../modules/sprint26/citizen-pii-redact';

describe('checkCitizenPiiRedact', () => {
  it('passes valid citizen_pii_redact_val readings within [100, 100] pct', () => {
    const res = checkCitizenPiiRedact({ targetId: 'security-26-a', reading: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkCitizenPiiRedact({ targetId: 'security-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkCitizenPiiRedact({ targetId: '', reading: 100.0 })).toThrow('targetId');
    expect(() => checkCitizenPiiRedact({ targetId: 'security-26-c', reading: -2 })).toThrow('citizen_pii_redact_val');
  });
});
