import { randomUUID } from "crypto";

export function newId(): string {
  return randomUUID().replace(/-/g, "");
}

export function newCode(length = 10): string {
  const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
  let out = "";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  for (const byte of bytes) out += alphabet[byte % alphabet.length];
  return out;
}
