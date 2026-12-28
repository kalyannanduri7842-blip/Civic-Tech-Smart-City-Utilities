import { verifyManholeCoverTilt } from '../../modules/sprint100/manhole-cover-tilt';

describe('verifyManholeCoverTilt', () => {
  it('passes valid manhole_cover_tilt_val inside [0, 3] deg_tilt', () => {
    const res = verifyManholeCoverTilt({ subjectId: 'roads-100-a', measured: 1.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 3 and invalid inputs', () => {
    expect(verifyManholeCoverTilt({ subjectId: 'roads-100-b', measured: 7.0 }).passed).toBe(false);
    expect(() => verifyManholeCoverTilt({ subjectId: '', measured: 1.5 })).toThrow('subjectId');
    expect(() => verifyManholeCoverTilt({ subjectId: 'roads-100-c', measured: -3 })).toThrow('manhole_cover_tilt_val');
  });
});
