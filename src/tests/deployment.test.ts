import request from 'supertest';
import app from '../app';
import prisma from '../db/prisma';
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';

describe('Deployment API', () => {
  beforeAll(async () => {
    await prisma.usageEvent.deleteMany();
    await prisma.deployment.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  let deploymentId: string;

  it('POST /deployments should create a deployment', async () => {
    const res = await request(app).post('/deployments').send({ model: 'model-a' });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('deployment_id');
    expect(res.body.status).toBe('provisioning');
    deploymentId = res.body.deployment_id;
  });

  it('GET /deployments/:id should return status provisioning', async () => {
    const res = await request(app).get(`/deployments/${deploymentId}`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('provisioning');
  });

  it('DELETE /deployments/:id should terminate', async () => {
    const res = await request(app).delete(`/deployments/${deploymentId}`);
    expect(res.status).toBe(200);
    
    const getRes = await request(app).get(`/deployments/${deploymentId}`);
    expect(getRes.body.status).toBe('terminated');
  });
});
