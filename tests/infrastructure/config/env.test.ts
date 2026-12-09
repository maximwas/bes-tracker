import { describe, expect, it } from 'vitest';
import { validateEnv } from '../../../src/infrastructure/config/env';

describe('validateEnv', () => {
  it('throws when DATABASE_URL is missing', () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL/);
  });
});
