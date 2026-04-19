/**
 * Decode JWT payload (id_token / credential) in the browser — no signature verify
 * (acceptable here only to read `sub`/email after Google/Apple handoff; production backends should verify).
 */
export function decodeJwtPayload(jwt) {
  if (typeof jwt !== "string" || jwt.length > 20000) throw new Error("invalid_token");
  const parts = jwt.split(".");
  if (parts.length < 2) throw new Error("invalid_token");
  const part = parts[1];
  const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4;
  const padded = pad ? b64 + "=".repeat(4 - pad) : b64;
  let json;
  try {
    json = atob(padded);
  } catch {
    throw new Error("invalid_token");
  }
  try {
    return JSON.parse(json);
  } catch {
    throw new Error("invalid_token");
  }
}
