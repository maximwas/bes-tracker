import { describe, expect, it } from 'vitest';
import {
  decodeCursor,
  encodeCursor,
} from '../../../src/infrastructure/database/keyset-cursor';

const cursor = {
  createdAt: '2026-11-01T09:00:00.123456Z',
  id: '00000003-0000-7000-8000-000000000001',
};

describe('keyset cursor', () => {
  it('round-trips the exact database timestamp with microseconds', () => {
    const encoded = encodeCursor(cursor);

    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeCursor(encoded)).toEqual(cursor);
  });
});
