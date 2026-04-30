import { describe, it, expect } from 'vitest';
import { isDataUri } from './media';

describe('media utils', () => {
  it('detects data URI', () => {
    expect(isDataUri('data:image/png;base64,abcd')).toBe(true);
    expect(isDataUri('https://example.com/a.png')).toBe(false);
  });
});
