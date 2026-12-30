import { describe, expect, it } from 'vitest';
import { shouldReleaseEvCharger } from '../../services/cityops25/ev-charger-release';

describe('shouldReleaseEvCharger', () => {
  it('releases unclaimed EV chargers past 15-minute arrival grace', () => {
    expect(shouldReleaseEvCharger(16, false)).toBe(true);
    expect(shouldReleaseEvCharger(20, true)).toBe(false);
  });
});
