import request from 'supertest';
import app from '../app';
import prisma from '../db/prisma';
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';

describe('Completions & Usage API', () => {
  let readyDeploymentId: string;
  let validApiKey = 'sk-test-key';

  beforeAll(async () => {
    await prisma.usageEvent.deleteMany();
    await prisma.deployment.deleteMany();

    const dep = await prisma.deployment.create({
      data: {
        model: 'model-b',
        status: 'ready',
        api_key: validApiKey,
        endpoint_url: 'http://localhost:3000/completions'
      }
    });
    readyDeploymentId = dep.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('POST /v1/:deployment_id/completions should work and log usage', async () => {
    const res = await request(app)
      .post(`/v1/${readyDeploymentId}/completions`)
      .set('Authorization', `Bearer ${validApiKey}`)
      .send({ prompt: 'hello world' });
    
    if (res.status !== 200) {
      console.log('TEST FAILED 404 DEBUG:', res.body, res.text, { reqPath: `/v1/${readyDeploymentId}/completions` });
    }

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('output');
    expect(res.body).toHaveProperty('input_tokens');

    const usageRes = await request(app).get(`/usage?api_key=${validApiKey}&from=2020-01-01T00:00:00.000Z&to=2030-01-01T00:00:00.000Z`);
    expect(usageRes.status).toBe(200);
    expect(usageRes.body.total_tokens).toBeGreaterThan(0);
  });
});
