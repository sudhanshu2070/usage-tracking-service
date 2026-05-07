export class RateLimiter {
  private static requests = new Map<string, number[]>();

  static isRateLimited(apiKey: string): boolean {
    const now = Date.now();
    const windowStart = now - 60 * 1000; // 1 minute window

    let timestamps = this.requests.get(apiKey) || [];
    // removing timestamps outside of window
    timestamps = timestamps.filter(ts => ts > windowStart);

    if (timestamps.length >= 100) {
      this.requests.set(apiKey, timestamps);
      return true;
    }

    timestamps.push(now);
    this.requests.set(apiKey, timestamps);
    return false;
  }
}
