import { describe, expect, it } from 'vitest';
import { canAdvanceWorkOrder } from '../../services/cityops25/workorder-fsm';

describe('canAdvanceWorkOrder', () => {
  it('requires site work verification prior to closure', () => {
    expect(canAdvanceWorkOrder('ISSUED', 'CLOSED')).toBe(false);
    expect(canAdvanceWorkOrder('VERIFIED', 'CLOSED')).toBe(true);
  });
});
