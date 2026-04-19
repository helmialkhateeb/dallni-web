import Dexie from "dexie";
import { hashPasswordPbkdf2, verifyPasswordPbkdf2 } from "../utils/passwordCrypto.js";
import {
  assertNotRateLimited,
  recordLoginFailure,
  clearLoginThrottle,
} from "../utils/loginThrottle.js";

export const db = new Dexie("DallniDB");

db.version(1).stores({
  users: "++id, &email",
  favorites: "++id, &[accountKey+placeId], accountKey, placeId",
  settings: "key",
});

db.version(2).stores({
  users: "++id, &email, appleSub",
  favorites: "++id, &[accountKey+placeId], accountKey, placeId",
  settings: "key",
});

db.version(3).stores({
  users: "++id, &email, appleSub, googleSub",
  favorites: "++id, &[accountKey+placeId], accountKey, placeId",
  settings: "key",
});

/** Legacy: single SHA-256(password + salt); migrated to PBKDF2 on next successful login. */
async function hashPasswordLegacy(password, salt) {
  const enc = new TextEncoder();
  const data = enc.encode(password + salt);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function dbSignup({ email, password, displayName }) {
  const normalized = email.trim().toLowerCase();
  const existing = await db.users.where("email").equals(normalized).first();
  if (existing) return { ok: false, error: "email_taken" };
  const pw = await hashPasswordPbkdf2(password);
  await db.users.add({
    email: normalized,
    displayName: displayName.trim() || normalized.split("@")[0],
    ...pw,
    createdAt: Date.now(),
  });
  return { ok: true };
}

/** Sign in or register with Apple `sub` (stable user id from id_token). */
export async function dbLoginOrRegisterApple({ appleSub, email, displayName }) {
  if (!appleSub) return { ok: false, error: "invalid" };

  const byApple = await db.users.where("appleSub").equals(appleSub).first();
  if (byApple) {
    return {
      ok: true,
      user: { id: byApple.id, email: byApple.email, displayName: byApple.displayName },
    };
  }

  let normalized = (email || "").trim().toLowerCase();
  if (!normalized) {
    const safe = appleSub.replace(/[^a-z0-9]/gi, "").slice(0, 28) || "user";
    normalized = `apple_${safe}@dallni.local`;
  }

  let taken = await db.users.where("email").equals(normalized).first();
  if (taken) {
    normalized = `apple_${appleSub.slice(0, 10)}_${Date.now()}@dallni.local`;
  }

  const dummyPw = `${crypto.randomUUID()}${crypto.randomUUID()}`;
  const pw = await hashPasswordPbkdf2(dummyPw);
  const name =
    (displayName || "").trim() ||
    (normalized.startsWith("apple_") ? "Apple" : normalized.split("@")[0]);

  const id = await db.users.add({
    email: normalized,
    displayName: name,
    ...pw,
    appleSub,
    createdAt: Date.now(),
  });

  const row = await db.users.get(id);
  return {
    ok: true,
    user: { id: row.id, email: row.email, displayName: row.displayName },
  };
}

/** Sign in or register with Google `sub` from id_token credential. */
export async function dbLoginOrRegisterGoogle({ googleSub, email, displayName }) {
  if (!googleSub) return { ok: false, error: "invalid" };

  const byGoogle = await db.users.where("googleSub").equals(googleSub).first();
  if (byGoogle) {
    return {
      ok: true,
      user: { id: byGoogle.id, email: byGoogle.email, displayName: byGoogle.displayName },
    };
  }

  const normalized = (email || "").trim().toLowerCase();
  if (normalized) {
    const byEmail = await db.users.where("email").equals(normalized).first();
    if (byEmail) {
      await db.users.update(byEmail.id, { googleSub });
      return {
        ok: true,
        user: { id: byEmail.id, email: byEmail.email, displayName: byEmail.displayName },
      };
    }
  }

  let emailFinal = normalized;
  if (!emailFinal) {
    const safe = googleSub.replace(/[^a-z0-9]/gi, "").slice(0, 28) || "user";
    emailFinal = `google_${safe}@dallni.local`;
  }

  let taken = await db.users.where("email").equals(emailFinal).first();
  if (taken) {
    emailFinal = `google_${googleSub.slice(0, 10)}_${Date.now()}@dallni.local`;
  }

  const dummyPw = `${crypto.randomUUID()}${crypto.randomUUID()}`;
  const pw = await hashPasswordPbkdf2(dummyPw);
  const name =
    (displayName || "").trim() ||
    (emailFinal.includes("@") ? emailFinal.split("@")[0] : "Google");

  const id = await db.users.add({
    email: emailFinal,
    displayName: name,
    ...pw,
    googleSub,
    createdAt: Date.now(),
  });

  const row = await db.users.get(id);
  return {
    ok: true,
    user: { id: row.id, email: row.email, displayName: row.displayName },
  };
}

export async function dbLogin({ email, password }) {
  const normalized = email.trim().toLowerCase();
  const limited = assertNotRateLimited(normalized);
  if (!limited.ok) {
    return { ok: false, error: "rate_limited", retryAfterMs: limited.retryAfterMs };
  }

  const user = await db.users.where("email").equals(normalized).first();
  if (!user) {
    recordLoginFailure(normalized);
    return { ok: false, error: "invalid" };
  }

  let valid = false;
  if (user.passwordAlgo === "pbkdf2-sha256") {
    valid = await verifyPasswordPbkdf2(
      password,
      user.passwordHash,
      user.salt,
      user.pbkdf2Iterations
    );
  } else {
    const h = await hashPasswordLegacy(password, user.salt);
    if (h === user.passwordHash) {
      valid = true;
      const upgraded = await hashPasswordPbkdf2(password);
      await db.users.update(user.id, upgraded);
    }
  }

  if (!valid) {
    recordLoginFailure(normalized);
    return { ok: false, error: "invalid" };
  }

  clearLoginThrottle(normalized);
  return {
    ok: true,
    user: { id: user.id, email: user.email, displayName: user.displayName },
  };
}

export function accountKeyFromUser(user) {
  if (user?.email) return `u:${user.email}`;
  return "guest";
}

export async function dbToggleFavorite(accountKey, placeId) {
  const n = await db.favorites.where("[accountKey+placeId]").equals([accountKey, placeId]).count();
  if (n > 0) {
    await db.favorites.where("[accountKey+placeId]").equals([accountKey, placeId]).delete();
    return false;
  }
  await db.favorites.add({ accountKey, placeId, addedAt: Date.now() });
  return true;
}

export async function dbIsFavorite(accountKey, placeId) {
  const c = await db.favorites.where("[accountKey+placeId]").equals([accountKey, placeId]).count();
  return c > 0;
}

export async function dbListFavoriteIds(accountKey) {
  const rows = await db.favorites.where("accountKey").equals(accountKey).toArray();
  return new Set(rows.map((r) => r.placeId));
}
