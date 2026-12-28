/** crypto.randomUUID only exists on HTTPS and localhost. Fall back for plain HTTP addresses on a local network. */
export function createId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();

  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
