import { verifyCarbonLedSaved } from '../../modules/sprint100/carbon-led-saved';

describe('verifyCarbonLedSaved', () => {
  it('passes valid carbon_led_saved_val inside [35, 70] pct_saved', () => {
    const res = verifyCarbonLedSaved({ subjectId: 'analytics-100-a', measured: 52.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 70 and invalid inputs', () => {
    expect(verifyCarbonLedSaved({ subjectId: 'analytics-100-b', measured: 78.75 }).passed).toBe(false);
    expect(() => verifyCarbonLedSaved({ subjectId: '', measured: 52.5 })).toThrow('subjectId');
    expect(() => verifyCarbonLedSaved({ subjectId: 'analytics-100-c', measured: -3 })).toThrow('carbon_led_saved_val');
  });
});
