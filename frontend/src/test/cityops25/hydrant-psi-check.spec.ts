import { describe, expect, it } from 'vitest';
import { assessHydrantReadiness } from '../../services/cityops25/hydrant-psi-check';

describe('assessHydrantReadiness', () => {
  it('validates NFPA minimum static pressure and flow capacity', () => {
    expect(assessHydrantReadiness(65, 1200, true)).toBe('NFPA_PASS');
    expect(assessHydrantReadiness(40, 800, true)).toBe('LOW_FLOW');
    expect(assessHydrantReadiness(60, 1200, false)).toBe('OUT_OF_SERVICE');
  });
});
