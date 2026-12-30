import { describe, expect, it } from 'vitest';
import { scoreBinCollectionTier } from '../../services/cityops25/waste-bin-dispatch';

describe('scoreBinCollectionTier', () => {
  it('escalates aging organic bins before overflow', () => {
    expect(scoreBinCollectionTier(72, 30, true)).toBe('IMMEDIATE_DISPATCH');
    expect(scoreBinCollectionTier(50, 12, false)).toBe('DEFER_NEXT_CYCLE');
  });
});
