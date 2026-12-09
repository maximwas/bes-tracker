import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ApiModule } from '../../src/api/api.module';

const projectId = '01938a6e-8b10-7a2c-8f3d-2c4b6e8a0f12';

let app: INestApplication;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [ApiModule],
  }).compile();

  app = moduleRef.createNestApplication();
  await app.init();
});

afterAll(() => app.close());

describe('ApiModule over HTTP', () => {
  it('rejects an invalid body with 400 problem+json listing the fields', async () => {
    const response = await request(app.getHttpServer())
      .post(`/projects/${projectId}/tasks`)
      .send({ title: '', assigneeId: 'not-a-uuid' });

    expect(response.status).toBe(400);
    expect(response.headers['content-type']).toMatch(
      /^application\/problem\+json/,
    );
    expect(response.body).toMatchObject({
      status: 400,
      code: 'BAD_REQUEST',
    });
    expect(
      response.body.errors.map((error: { field: string }) => error.field),
    ).toEqual(['title', 'assigneeId']);
  });

  it('answers a valid request with 501 problem+json from the service stub', async () => {
    const response = await request(app.getHttpServer())
      .post(`/projects/${projectId}/tasks`)
      .send({ title: 'Pour the foundation of section B' });

    expect(response.status).toBe(501);
    expect(response.headers['content-type']).toMatch(
      /^application\/problem\+json/,
    );
    expect(response.body).toMatchObject({
      status: 501,
      code: 'NOT_IMPLEMENTED',
      detail: 'TaskService.create is not implemented yet',
    });
  });
});
