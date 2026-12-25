import test from "node:test";
import assert from "node:assert/strict";
import {
  claimDomain, claimTokenMatches, claimTxtRecord, CLAIM_TOKEN_MINUTES, hashClaimToken,
  issueClaimToken, normalizeClaimEmail, normalizeClaimPhone, normalizeClaimToken, verifyClaimDomain,
} from "../lib/claim-proof";

test("claim email is normalized without changing the published recipient", () => {
  assert.equal(normalizeClaimEmail(" Owner@Example.COM "), "owner@example.com");
  for (const value of ["", "not-an-email", "<script>@example.com", "owner@localhost"]) assert.throws(() => normalizeClaimEmail(value));
});
test("claim phone requires a valid North American business number", () => {
  assert.equal(normalizeClaimPhone("(619) 555-0123"), "+16195550123");
  assert.equal(normalizeClaimPhone("1-619-555-0123"), "+16195550123");
  for (const value of ["123", "+44 20 7946 0958", "1111111111", "call us"]) assert.throws(() => normalizeClaimPhone(value));
});
test("domain proof extracts only public business hosts", () => {
  assert.equal(claimDomain("https://www.Example.com/store?ref=test"), "www.example.com");
  assert.equal(claimDomain("http://example.com."), "example.com");
  for (const value of ["javascript:alert(1)", "https://127.0.0.1", "http://localhost:3000", "https://user:pass@example.com", "https://example.com:8443", "https://internal", "file://example.com", "https://example.com.evil.local", "https://service.example"]) assert.throws(() => claimDomain(value));
});
test("claim tokens have 128-bit entropy, one-way hashes, bounded lifetime, and copy-friendly formatting", () => {
  const now = new Date("2026-12-25T12:00:00Z");
  const proof = issueClaimToken(now);
  assert.match(proof.token, /^[A-F0-9]{4}(?:-[A-F0-9]{4}){7}$/);
  assert.match(proof.tokenHash, /^[a-f0-9]{64}$/);
  assert.equal(proof.tokenHash, hashClaimToken(proof.token.toLowerCase().replaceAll("-", " ")));
  assert.notEqual(issueClaimToken(now).token, proof.token);
  assert.equal(proof.expiresAt.getTime() - now.getTime(), CLAIM_TOKEN_MINUTES * 60_000);
  assert.equal(claimTokenMatches(proof.token, proof.tokenHash), true);
  assert.equal(claimTokenMatches("wrong-code", proof.tokenHash), false);
  assert.equal(normalizeClaimToken(proof.token), proof.token.replaceAll("-", ""));
});
test("DNS verification matches only the exact TXT record on the proof hostname", async () => {
  const proof = issueClaimToken();
  const calls: string[] = [];
  const resolver = async (name: string) => { calls.push(name); return [["taporscan-claim=", normalizeClaimToken(proof.token)]]; };
  assert.equal(await verifyClaimDomain("example.com", proof.token, 100, resolver), true);
  assert.deepEqual(calls, ["_taporscan-claim.example.com"]);
  assert.equal(claimTxtRecord(proof.token), `taporscan-claim=${normalizeClaimToken(proof.token)}`);
  assert.equal(await verifyClaimDomain("example.com", proof.token, 100, async () => [["taporscan-claim=WRONG"]]), false);
  assert.equal(await verifyClaimDomain("example.com", proof.token, 100, async () => { throw new Error("ENOTFOUND"); }), false);
});
test("a stalled DNS proof fails closed and reports timeout", async () => {
  await assert.rejects(verifyClaimDomain("example.com", "wrong", 10, () => new Promise(() => {})), /timed out/);
});
