/**
 * PBKDF2-SHA256 for password hashing in the browser (Web Crypto API).
 * Replaces fast single-pass SHA-256 which is unsuitable for passwords.
 */

const PBKDF2_ITERATIONS = 210_000;
const DKLEN_BITS = 256;

function bytesToBase64(bytes) {
  let bin = "";
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < u.length; i++) bin += String.fromCharCode(u[i]);
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function hashPasswordPbkdf2(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    DKLEN_BITS
  );
  const hashArr = new Uint8Array(bits);
  return {
    passwordAlgo: "pbkdf2-sha256",
    passwordHash: bytesToBase64(hashArr),
    salt: bytesToBase64(salt),
    pbkdf2Iterations: PBKDF2_ITERATIONS,
  };
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a[i] ^ b[i];
  return x === 0;
}

export async function verifyPasswordPbkdf2(password, hashB64, saltB64, iterations) {
  const salt = base64ToBytes(saltB64);
  const expected = base64ToBytes(hashB64);
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const iters = typeof iterations === "number" && iterations > 0 ? iterations : PBKDF2_ITERATIONS;
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: iters,
      hash: "SHA-256",
    },
    keyMaterial,
    DKLEN_BITS
  );
  return timingSafeEqual(new Uint8Array(bits), expected);
}
