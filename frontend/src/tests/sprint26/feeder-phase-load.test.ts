import { checkFeederPhaseLoad } from '../../modules/sprint26/feeder-phase-load';

describe('checkFeederPhaseLoad', () => {
  it('passes valid feeder_phase_load_val readings within [10, 85] pct_kva', () => {
    const res = checkFeederPhaseLoad({ targetId: 'power-26-a', reading: 47.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 85 and validates bounds', () => {
    expect(checkFeederPhaseLoad({ targetId: 'power-26-b', reading: 103.75 }).passed).toBe(false);
    expect(() => checkFeederPhaseLoad({ targetId: '', reading: 47.5 })).toThrow('targetId');
    expect(() => checkFeederPhaseLoad({ targetId: 'power-26-c', reading: -2 })).toThrow('feeder_phase_load_val');
  });
});
