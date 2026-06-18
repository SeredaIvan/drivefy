import { describe, it, expect } from 'vitest';
import { capitalize } from '@common';

describe('capitalize', () => {
  it('returns undefined / empty unchanged', () => {
    expect(capitalize(undefined)).toBeUndefined();
    expect(capitalize('')).toBe('');
  });

  it('uppercases the first letter', () => {
    expect(capitalize('економ')).toBe('Економ');
    expect(capitalize('a')).toBe('A');
  });

  it('leaves the rest of the string intact', () => {
    expect(capitalize('hELLO')).toBe('HELLO');
  });
});
