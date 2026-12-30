import { describe, expect, it } from 'vitest';
import { computeFeederReliability } from '../../services/cityops25/grid-saidi-saifi';

describe('computeFeederReliability', () => {
  it('computes SAIDI and SAIFI indices cleanly', () => {
    expect(computeFeederReliability(1000, 250, 12500)).toEqual({ saidiMinutes: 12.5, saifiEvents: 0.25 });
  });
});
