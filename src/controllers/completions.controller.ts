import { Request, Response } from 'express';
import { z } from 'zod';
import { mockTokens } from '../utils/token.util';
import { UsageService } from '../services/usage.service';

const completionSchema = z.object({
  prompt: z.string().min(1),
});

export class CompletionsController {
  static async generate(req: Request, res: Response): Promise<void> {
    try {
      const parsed = completionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.format() });
        return;
      }

      const { prompt } = parsed.data;
      const { apiKey, deploymentId, model } = (req as any).auth;

      const { input_tokens, output_tokens } = mockTokens(prompt);

      // Logging usage event synchronously before returning response, or asynchronously.
      await UsageService.logUsage({
        apiKey,
        deploymentId,
        model,
        inputTokens: input_tokens,
        outputTokens: output_tokens
      });

      res.status(200).json({
        output: "mocked response",
        input_tokens,
        output_tokens
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}
