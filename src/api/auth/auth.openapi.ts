import { z } from 'zod';
import {
  loginRequestSchema,
  loginResponseSchema,
  userResponseSchema,
} from '../../application/auth/auth.dto';
import { exampleIds } from '../common/openapi-examples';

const userExample = {
  id: exampleIds.owner,
  email: 'olena.owner@bes.test',
  name: 'Olena Kovalenko',
};

export const userResponse = userResponseSchema.register(z.globalRegistry, {
  id: 'User',
  examples: [userExample],
});

export const loginRequest = loginRequestSchema.register(z.globalRegistry, {
  id: 'LoginRequest',
  examples: [
    { email: 'olena.owner@bes.test', password: 'correct-horse-battery' },
  ],
});

export const loginResponse = loginResponseSchema.register(z.globalRegistry, {
  id: 'LoginResponse',
  examples: [
    {
      accessToken:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMTkzOGE2ZSJ9.c2lnbmF0dXJl',
      expiresAt: '2026-12-09T13:00:00.000Z',
      user: userExample,
    },
  ],
});
