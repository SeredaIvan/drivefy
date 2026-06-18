import { describe, it, expect } from 'vitest';
import { getSortOrder } from '@common';

describe('getSortOrder', () => {
  it('returns undefined when the active column differs', () => {
    expect(getSortOrder('name', 'price', 'ASC')).toBeUndefined();
  });

  it('maps ASC to ascend', () => {
    expect(getSortOrder('price', 'price', 'ASC')).toBe('ascend');
  });

  it('maps anything else to descend', () => {
    expect(getSortOrder('price', 'price', 'DESC')).toBe('descend');
    expect(getSortOrder('price', 'price')).toBe('descend');
  });
});
