import { describe, expect, it } from 'vitest';
import { assessBusHeadwaySpacing } from '../../services/cityops25/transit-headway-bunch';

describe('assessBusHeadwaySpacing', () => {
  it('detects both bus bunching and excessive headway gaps', () => {
    expect(assessBusHeadwaySpacing(3, 10)).toBe('BUNCHING_ALERT');
    expect(assessBusHeadwaySpacing(18, 10)).toBe('SERVICE_GAP_ALERT');
    expect(assessBusHeadwaySpacing(9, 10)).toBe('ON_HEADWAY');
  });
});
