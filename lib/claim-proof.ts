import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { resolveTxt } from "node:dns/promises";
import { domainToASCII } from "node:url";

export type ClaimChannel = "EMAIL" | "PHONE" | "DOMAIN";
export const CLAIM_TOKEN_MINUTES = 30;
export const CLAIM_MAX_ATTEMPTS = 5;
const RESERVED_DOMAINS = /(?:^|\.)(?:localhost|local|internal|invalid|test|example)$/;

export function normalizeClaimEmail(value: string) {
  const email = value.trim().toLowerCase();
  if (email.length > 190 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
    throw new Error("The business email is invalid. Ask an administrator to update it.");
  }
  return email;
}

export function normalizeClaimPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!/^(?:1)?[2-9]\d{9}$/.test(digits)) {
    throw new Error("A North American business phone number is required for SMS verification.");
  }
  return `+1${digits.replace(/^1/, "")}`;
}

/** DNS-only proof: never fetch an owner-supplied URL or follow redirects. */
export function claimDomain(value: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("The business website is invalid. Ask an administrator to update it.");
  }
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.port) {
    throw new Error("Use a normal business website without credentials or a custom port.");
  }
  const hostname = domainToASCII(url.hostname).toLowerCase().replace(/\.$/, "");
  if (!hostname.includes(".") || hostname.length > 190) {
    throw new Error("Use a public business domain, not a local or IP address.");
  }
  if (/^[\d.]+$/.test(hostname) || hostname.includes(":") || RESERVED_DOMAINS.test(hostname)) {
    throw new Error("Use a public business domain, not a local or IP address.");
  }
  if (!/^[a-z0-9.-]+$/.test(hostname)) throw new Error("The business domain is invalid.");
  return hostname;
}

export function normalizeClaimToken(value: string) {
  return value.replace(/[\s-]/g, "").toUpperCase();
}

export function hashClaimToken(value: string) {
  return createHash("sha256").update(normalizeClaimToken(value), "utf8").digest("hex");
}

export function claimTokenMatches(value: string, expectedHash: string) {
  const actual = Buffer.from(hashClaimToken(value), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function issueClaimToken(now = new Date()) {
  const raw = randomBytes(16).toString("hex").toUpperCase();
  const token = raw.match(/.{4}/g)!.join("-");
  return {
    token,
    tokenHash: hashClaimToken(token),
    expiresAt: new Date(now.getTime() + CLAIM_TOKEN_MINUTES * 60_000),
    txtName: "",
  };
}

export function claimTxtRecord(token: string) {
  return `taporscan-claim=${normalizeClaimToken(token)}`;
}

export async function verifyClaimDomain(domain: string, token: string, timeoutMs = 5_000, resolver: (name: string) => Promise<readonly string[][]> = resolveTxt) {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    try {
      const records = await Promise.race([
        Promise.resolve().then(() => resolver(`_taporscan-claim.${domain}`)),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => reject(new Error("DNS lookup timed out. Check the record and try again.")), timeoutMs);
        }),
      ]);
      return records.some((chunks) => chunks.join("").trim() === claimTxtRecord(token));
    } catch (error) {
      if (error instanceof Error && error.message.includes("timed out")) throw error;
      return false;
    }
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
