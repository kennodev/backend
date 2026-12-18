export const MAX_FAILED_ATTEMPTS = 5;
export const LOCK_WINDOW_MS = 15 * 60 * 1000;

export function nextFailedLoginState(
  current: { count: number; lastFailedAt: Date | null },
  now: Date,
): { count: number; lockedUntil: Date | null } {
  const windowExpired =
    !current.lastFailedAt || now.getTime() - current.lastFailedAt.getTime() > LOCK_WINDOW_MS;
  const count = windowExpired ? 1 : current.count + 1;
  const lockedUntil =
    count >= MAX_FAILED_ATTEMPTS ? new Date(now.getTime() + LOCK_WINDOW_MS) : null;
  return { count, lockedUntil };
}