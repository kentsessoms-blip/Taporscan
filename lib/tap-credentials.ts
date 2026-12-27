import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export type ActivationState = "PENDING" | "CLAIMED" | "LOST";

export function issueMemberId() {
  return "TS-" + randomBytes(16).toString("hex").toUpperCase();
}

// Fits the existing scan_tags.code column and remains compatible with /s/<code>.
export function issueDeviceCode() {
  return randomBytes(12).toString("hex").toUpperCase();
}

function normalizeSecret(value: string) {
  return value.replace(/[\s-]/g, "").toUpperCase();
}

export function hashActivationSecret(value: string) {
  return createHash("sha256").update("taporscan-device-activation:v1:" + normalizeSecret(value)).digest("hex");
}

export function issueActivationSecret() {
  const raw = randomBytes(16).toString("hex").toUpperCase();
  return { secret: raw.match(/.{4}/g)!.join("-"), secretHash: hashActivationSecret(raw) };
}

export function activationSecretMatches(input: string, expectedHash: string | null) {
  if (!expectedHash || !/^[A-F0-9]{32}$/.test(normalizeSecret(input)) || !/^[0-9a-f]{64}$/.test(expectedHash)) return false;
  return timingSafeEqual(Buffer.from(hashActivationSecret(input), "hex"), Buffer.from(expectedHash, "hex"));
}

export function canActivate(state: ActivationState | null, secret: string, expectedHash: string | null) {
  return state === "PENDING" && activationSecretMatches(secret, expectedHash);
}

export function canResume(state: ActivationState | null) {
  return state !== "PENDING" && state !== "LOST";
}

export function resolveDeviceState(active: boolean, state: ActivationState | null) {
  if (state === "PENDING") return "pending";
  if (state === "LOST") return "lost";
  return active ? "active" : "paused";
}
