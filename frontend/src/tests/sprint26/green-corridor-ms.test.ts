import { checkGreenCorridorMs } from '../../modules/sprint26/green-corridor-ms';

describe('checkGreenCorridorMs', () => {
  it('passes valid green_corridor_ms_val readings within [50, 900] ms', () => {
    const res = checkGreenCorridorMs({ targetId: 'emergency-26-a', reading: 475.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 900 and validates bounds', () => {
    expect(checkGreenCorridorMs({ targetId: 'emergency-26-b', reading: 1112.5 }).passed).toBe(false);
    expect(() => checkGreenCorridorMs({ targetId: '', reading: 475.0 })).toThrow('targetId');
    expect(() => checkGreenCorridorMs({ targetId: 'emergency-26-c', reading: -2 })).toThrow('green_corridor_ms_val');
  });
});
