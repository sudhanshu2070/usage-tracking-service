import prisma from '../db/prisma';

export class UsageService {
  static async logUsage(params: {
    apiKey: string;
    deploymentId: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
  }) {
    return prisma.usageEvent.create({
      data: {
        api_key: params.apiKey,
        deployment_id: params.deploymentId,
        model: params.model,
        input_tokens: params.inputTokens,
        output_tokens: params.outputTokens,
      }
    });
  }
}
