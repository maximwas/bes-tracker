import { describe, expect, it } from 'vitest';
import { escapeLikePattern } from '../../../src/infrastructure/database/like-pattern';

describe('LIKE escaping', () => {
  it('escapes percent, underscore and backslash', () => {
    expect(escapeLikePattern('50%_a\\b')).toBe('50\\%\\_a\\\\b');
  });
});
