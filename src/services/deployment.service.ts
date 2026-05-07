import prisma from '../db/prisma';
import crypto from 'crypto';

export class DeploymentService {
  static async createDeployment(model: string) {
    const deployment = await prisma.deployment.create({
      data: {
        model,
        status: 'provisioning',
      },
    });

    // Simulating async provisioning (10 seconds)
    setTimeout(async () => {
      try {
        // Reading current status to verify it's not terminated while provisioning
        const current = await prisma.deployment.findUnique({ where: { id: deployment.id } });
        if (current && current.status !== 'terminated') {
          const apiKey = `sk-${crypto.randomUUID().replace(/-/g, '')}`;
          const endpointUrl = `http://localhost:3000/v1/${deployment.id}/completions`;
          
          await prisma.deployment.update({
            where: { id: deployment.id },
            data: {
              status: 'ready',
              api_key: apiKey,
              endpoint_url: endpointUrl
            }
          });
        }
      } catch (err) {
        console.error('Failed to provision deployment:', err);
      }
    }, 10000);

    return {
      deployment_id: deployment.id,
      status: deployment.status
    };
  }

  static async getDeployment(id: string) {
    return prisma.deployment.findUnique({
      where: { id },
      select: {
        id: true,
        model: true,
        status: true,
        api_key: true,
        endpoint_url: true,
        created_at: true
      }
    });
  }

  static async terminateDeployment(id: string) {
    return prisma.deployment.update({
      where: { id },
      data: { status: 'terminated' }
    });
  }
}
