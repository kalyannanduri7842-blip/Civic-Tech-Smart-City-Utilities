import { verifyCrosswalkPaintRetro } from '../../modules/sprint100/crosswalk-paint-retro';

describe('verifyCrosswalkPaintRetro', () => {
  it('passes valid crosswalk_paint_retro_val inside [180, 600] mcd', () => {
    const res = verifyCrosswalkPaintRetro({ subjectId: 'roads-100-a', measured: 390.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 600 and invalid inputs', () => {
    expect(verifyCrosswalkPaintRetro({ subjectId: 'roads-100-b', measured: 705.0 }).passed).toBe(false);
    expect(() => verifyCrosswalkPaintRetro({ subjectId: '', measured: 390.0 })).toThrow('subjectId');
    expect(() => verifyCrosswalkPaintRetro({ subjectId: 'roads-100-c', measured: -3 })).toThrow('crosswalk_paint_retro_val');
  });
});
