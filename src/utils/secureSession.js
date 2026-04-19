import { Capacitor } from "@capacitor/core";
import { SecureStoragePlugin } from "capacitor-secure-storage-plugin";

const SECURE_SESSION_KEY = "dalni_secure_session";
const LEGACY_LOCAL_SESSION_KEY = "dalni_session";

function isNative() {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export async function readSecureSession() {
  if (isNative()) {
    const { value } = await SecureStoragePlugin.get({ key: SECURE_SESSION_KEY });
    if (!value) return null;
    return JSON.parse(value);
  }
  const raw = sessionStorage.getItem(SECURE_SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function writeSecureSession(session) {
  const value = JSON.stringify(session);
  if (isNative()) {
    await SecureStoragePlugin.set({ key: SECURE_SESSION_KEY, value });
    return;
  }
  sessionStorage.setItem(SECURE_SESSION_KEY, value);
}

export async function clearSecureSession() {
  if (isNative()) {
    await SecureStoragePlugin.remove({ key: SECURE_SESSION_KEY });
    return;
  }
  sessionStorage.removeItem(SECURE_SESSION_KEY);
}

/**
 * Migrates old localStorage-based session once and clears legacy key.
 */
export function readLegacySessionFromLocalStorage() {
  try {
    const raw = localStorage.getItem(LEGACY_LOCAL_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.user) return null;
    return { user: parsed.user, token: parsed.token ?? null };
  } catch {
    return null;
  } finally {
    localStorage.removeItem(LEGACY_LOCAL_SESSION_KEY);
  }
}
