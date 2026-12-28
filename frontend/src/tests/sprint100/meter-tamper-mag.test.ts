import { verifyMeterTamperMag } from '../../modules/sprint100/meter-tamper-mag';

describe('verifyMeterTamperMag', () => {
  it('passes valid meter_tamper_mag_val inside [0, 0] alerts', () => {
    const res = verifyMeterTamperMag({ subjectId: 'water-100-a', measured: 0.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 0 and invalid inputs', () => {
    expect(verifyMeterTamperMag({ subjectId: 'water-100-b', measured: 4.0 }).passed).toBe(false);
    expect(() => verifyMeterTamperMag({ subjectId: '', measured: 0.0 })).toThrow('subjectId');
    expect(() => verifyMeterTamperMag({ subjectId: 'water-100-c', measured: -3 })).toThrow('meter_tamper_mag_val');
  });
});
