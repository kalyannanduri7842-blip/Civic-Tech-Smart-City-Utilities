import { describe, expect, it } from 'vitest';
import { canEvCompleteRoute } from '../../services/cityops25/fleet-ev-dispatch';

describe('canEvCompleteRoute', () => {
  it('enforces 15% battery reserve above nominal route consumption', () => {
    expect(canEvCompleteRoute(60, 100, 40, 1.1)).toBe(true);
    expect(canEvCompleteRoute(50, 100, 45, 1.1)).toBe(false);
  });
});
