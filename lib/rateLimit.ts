const WINDOW_MS = 60 * 60 * 1000;

const globalForLimits = globalThis as typeof globalThis & {
  __aiDocumentChatLimits?: Map<string, { startedAt: number; count: number }>;
};

/**
 * Counts one call against an hourly budget for the whole server, because every caller spends the same OpenAI credit.
 * Returns the number of seconds to wait when the budget is used up, otherwise null.
 */
export function takeFromHourlyBudget(name: string, limit: number) {
  globalForLimits.__aiDocumentChatLimits ??= new Map();

  const limits = globalForLimits.__aiDocumentChatLimits;
  const now = Date.now();
  const current = limits.get(name);

  if (!current || now - current.startedAt >= WINDOW_MS) {
    limits.set(name, { startedAt: now, count: 1 });
    return null;
  }

  if (current.count >= limit) {
    return Math.ceil((current.startedAt + WINDOW_MS - now) / 1000);
  }

  current.count += 1;
  return null;
}
