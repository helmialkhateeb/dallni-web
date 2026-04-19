/** Client-side rate limit for password login (per normalized email, in-memory). */

const MAX_FAILS = 8;
const LOCK_MS = 15 * 60 * 1000;

/** @type {Map<string, { fails: number, lockedUntil: number }>} */
const state = new Map();

export function assertNotRateLimited(normalizedEmail) {
  const rec = state.get(normalizedEmail);
  const now = Date.now();
  if (rec && rec.lockedUntil > now) {
    return { ok: false, retryAfterMs: rec.lockedUntil - now };
  }
  return { ok: true };
}

export function recordLoginFailure(normalizedEmail) {
  const rec = state.get(normalizedEmail) || { fails: 0, lockedUntil: 0 };
  rec.fails += 1;
  if (rec.fails >= MAX_FAILS) {
    rec.lockedUntil = Date.now() + LOCK_MS;
    rec.fails = 0;
  }
  state.set(normalizedEmail, rec);
}

export function clearLoginThrottle(normalizedEmail) {
  state.delete(normalizedEmail);
}
