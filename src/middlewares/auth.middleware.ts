import { Request, Response, NextFunction } from 'express';
import prisma from '../db/prisma';
import { RateLimiter } from '../services/rateLimiter.service';

export const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing or invalid Authorization header' });
      return;
    }

    const apiKey = authHeader.split(' ')[1];

    const deploymentId = req.params.deployment_id as string;
    if (!deploymentId) {
      res.status(400).json({ error: 'Missing deployment_id path parameter' });
      return;
    }

    const deployment = await prisma.deployment.findUnique({
      where: { id: deploymentId }
    });

    if (!deployment) {
      // Returning 403 or 401 depends on design
      res.status(404).json({ error: 'Deployment not found' });
      return;
    }

    if (deployment.status !== 'ready') {
      res.status(409).json({ error: 'Deployment is not ready' });
      return;
    }

    if (deployment.api_key !== apiKey) {
      res.status(403).json({ error: 'API key does not match the deployment' });
      return;
    }

    if (RateLimiter.isRateLimited(apiKey)) {
      res.status(429).json({ error: 'Rate limit exceeded: max 100 requests per minute.' });
      return;
    }

    // Passing context
    (req as any).auth = {
      apiKey,
      deploymentId,
      model: deployment.model
    };

    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error in auth pipeline' });
  }
};
