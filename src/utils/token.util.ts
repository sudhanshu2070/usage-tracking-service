export function mockTokens(prompt: string) {
  const input_tokens = Math.round(prompt.length / 4);
  const output_tokens = Math.floor(Math.random() * (200 - 50 + 1)) + 50;
  return { input_tokens, output_tokens };
}
