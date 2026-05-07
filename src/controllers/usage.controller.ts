import { Request, Response } from 'express';
import prisma from '../db/prisma';

export class UsageController {
  static async getUsage(req: Request, res: Response): Promise<void> {
    try {
      const apiKey = req.query.api_key as string;
      const from = req.query.from as string;
      const to = req.query.to as string;
      const groupBy = req.query.group_by as string; // 'day' | 'model'

      if (!apiKey || !from || !to) {
        res.status(400).json({ error: 'Missing required query parameters: api_key, from, to' });
        return;
      }

      if (groupBy && groupBy !== 'day' && groupBy !== 'model') {
        res.status(400).json({ error: 'group_by must be either "day" or "model"' });
        return;
      }

      const events = await prisma.usageEvent.findMany({
        where: {
          api_key: apiKey,
          timestamp: {
            gte: new Date(from),
            lte: new Date(to)
          }
        }
      });

      let totalInputTokens = 0;
      let totalOutputTokens = 0;

      const grouped: Record<string, {
        input_tokens: number;
        output_tokens: number;
        cost: number;
      }> = {};

      events.forEach((event: any) => {
        totalInputTokens += event.input_tokens;
        totalOutputTokens += event.output_tokens;

        let groupKey = '';
        if (groupBy === 'model') {
          groupKey = event.model;
        } else if (groupBy === 'day') {
          groupKey = event.timestamp.toISOString().split('T')[0];
        }

        if (groupBy) {
          if (!grouped[groupKey]) {
            grouped[groupKey] = { input_tokens: 0, output_tokens: 0, cost: 0 };
          }
          grouped[groupKey].input_tokens += event.input_tokens;
          grouped[groupKey].output_tokens += event.output_tokens;
          grouped[groupKey].cost += (event.input_tokens / 1000) * 0.001 + (event.output_tokens / 1000) * 0.002;
        }
      });

      const totalCost = (totalInputTokens / 1000) * 0.001 + (totalOutputTokens / 1000) * 0.002;

      res.status(200).json({
        total_tokens: totalInputTokens + totalOutputTokens,
        total_cost: totalCost,
        breakdown: groupBy ? grouped : undefined
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}
