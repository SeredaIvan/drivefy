import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { getFullImageUrl } from './image.utils';

describe('getFullImageUrl', () => {
  const original = process.env.NEXT_PUBLIC_API_URL;

  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_API_URL;
  });
  afterEach(() => {
    process.env.NEXT_PUBLIC_API_URL = original;
  });

  it('returns placeholder for empty input', () => {
    expect(getFullImageUrl('')).toBe('/no_image.jpg');
  });

  it('passes through absolute http urls unchanged', () => {
    expect(getFullImageUrl('http://cdn.test/x.jpg')).toBe('http://cdn.test/x.jpg');
  });

  it('passes through blob: and data: urls unchanged', () => {
    expect(getFullImageUrl('blob:abc')).toBe('blob:abc');
    expect(getFullImageUrl('data:image/png;base64,AAAA')).toBe('data:image/png;base64,AAAA');
  });

  it('prefixes /uploads paths with the API host (api suffix stripped)', () => {
    process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3000/api';
    expect(getFullImageUrl('/uploads/cars/a.jpg')).toBe('http://localhost:3000/uploads/cars/a.jpg');
  });

  it('normalizes a relative uploads path missing the leading slash', () => {
    process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3000/api';
    expect(getFullImageUrl('uploads/x.jpg')).toBe('http://localhost:3000/uploads/x.jpg');
  });

  it('falls back to the default host when env is unset', () => {
    expect(getFullImageUrl('/uploads/x.jpg')).toBe('http://localhost:3000/uploads/x.jpg');
  });

  it('returns non-uploads relative path normalized with leading slash', () => {
    expect(getFullImageUrl('star.png')).toBe('/star.png');
    expect(getFullImageUrl('/star.png')).toBe('/star.png');
  });
});
