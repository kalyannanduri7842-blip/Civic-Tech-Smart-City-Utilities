import { describe, expect, it } from 'vitest';
import { evaluateCulvertDepth } from '../../services/cityops25/storm-drain-alert';

describe('evaluateCulvertDepth', () => {
  it('classifies stormwater culvert flood risk bands', () => {
    expect(evaluateCulvertDepth(185, 200)).toBe('FLASH_FLOOD_EMERGENCY');
    expect(evaluateCulvertDepth(110, 200)).toBe('WATCH');
  });
});
