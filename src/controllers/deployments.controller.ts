import { Request, Response } from 'express';
import { z } from 'zod';
import { DeploymentService } from '../services/deployment.service';

const createDeploymentSchema = z.object({
  model: z.enum(['model-a', 'model-b']),
});

export class DeploymentsController {
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const parsed = createDeploymentSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.format() });
        return;
      }

      const result = await DeploymentService.createDeployment(parsed.data.model);
      res.status(201).json(result);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async get(req: Request, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const deployment = await DeploymentService.getDeployment(id);
      if (!deployment) {
        res.status(404).json({ error: 'Deployment not found' });
        return;
      }

      if (deployment.status === 'ready') {
        res.status(200).json({
          status: deployment.status,
          endpoint_url: deployment.endpoint_url,
          api_key: deployment.api_key
        });
      } else {
        res.status(200).json({
          status: deployment.status
        });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async terminate(req: Request, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const deployment = await DeploymentService.getDeployment(id);
      if (!deployment) {
        res.status(404).json({ error: 'Deployment not found' });
        return;
      }

      await DeploymentService.terminateDeployment(id);
      res.status(200).json({ message: 'Deployment terminated' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}
