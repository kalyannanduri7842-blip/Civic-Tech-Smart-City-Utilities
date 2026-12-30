import { describe, expect, it } from 'vitest';
import { isInsideHazmatZone } from '../../services/cityops25/hazmat-evac-zone';

describe('isInsideHazmatZone', () => {
  it('detects locations inside 2km pipeline isolation zone', () => {
    expect(isInsideHazmatZone(17.39, 78.49, 17.385, 78.4867, 2)).toBe(true);
    expect(isInsideHazmatZone(17.55, 78.49, 17.385, 78.4867, 2)).toBe(false);
  });
});
