import { verifyAcousticLeakDb } from '../../modules/sprint100/acoustic-leak-db';

describe('verifyAcousticLeakDb', () => {
  it('passes valid acoustic_leak_db_val inside [0, 62] dB', () => {
    const res = verifyAcousticLeakDb({ subjectId: 'water-100-a', measured: 31.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 62 and invalid inputs', () => {
    expect(verifyAcousticLeakDb({ subjectId: 'water-100-b', measured: 77.5 }).passed).toBe(false);
    expect(() => verifyAcousticLeakDb({ subjectId: '', measured: 31.0 })).toThrow('subjectId');
    expect(() => verifyAcousticLeakDb({ subjectId: 'water-100-c', measured: -3 })).toThrow('acoustic_leak_db_val');
  });
});
