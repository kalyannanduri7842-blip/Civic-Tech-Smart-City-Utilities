import { checkNrwLeakLossPct } from '../../modules/sprint26/nrw-leak-loss-pct';

describe('checkNrwLeakLossPct', () => {
  it('passes valid nrw_leak_loss_pct_val readings within [0, 18] pct_loss', () => {
    const res = checkNrwLeakLossPct({ targetId: 'water-26-a', reading: 9.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 18 and validates bounds', () => {
    expect(checkNrwLeakLossPct({ targetId: 'water-26-b', reading: 22.5 }).passed).toBe(false);
    expect(() => checkNrwLeakLossPct({ targetId: '', reading: 9.0 })).toThrow('targetId');
    expect(() => checkNrwLeakLossPct({ targetId: 'water-26-c', reading: -2 })).toThrow('nrw_leak_loss_pct_val');
  });
});
