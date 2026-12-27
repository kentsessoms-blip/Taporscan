import { test } from "node:test";
import assert from "node:assert/strict";
import { issueMemberId, issueDeviceCode, issueActivationSecret, hashActivationSecret, canActivate, canResume, resolveDeviceState } from "../lib/tap-credentials";

test("member IDs and individual public device tokens use separate opaque namespaces", () => {
  const members = new Set(Array.from({length: 500}, issueMemberId));
  const devices = new Set(Array.from({length: 500}, issueDeviceCode));
  assert.equal(members.size, 500);
  assert.equal(devices.size, 500);
  for (const id of members) assert.match(id, /^TS-[0-9A-F]{32}$/);
  for (const code of devices) assert.match(code, /^[0-9A-F]{24}$/);
});

test("claim requires the private high-entropy secret, never the printed code", () => {
  const { secret, secretHash } = issueActivationSecret();
  assert.match(secretHash, /^[0-9a-f]{64}$/);
  assert.notEqual(secret, secretHash);
  assert.equal(hashActivationSecret(secret.replaceAll("-", "").toLowerCase()), secretHash);
  assert.equal(canActivate("PENDING", secret, secretHash), true);
  assert.equal(canActivate("PENDING", issueDeviceCode(), secretHash), false);
  assert.equal(canActivate("PENDING", issueActivationSecret().secret, secretHash), false);
  assert.equal(canActivate("PENDING", secret, null), false);
  assert.equal(canActivate("PENDING", secret, "not-a-hash"), false);
  assert.equal(canActivate("CLAIMED", secret, secretHash), false);
  assert.equal(canActivate("LOST", secret, secretHash), false);
  assert.equal(canActivate(null, secret, secretHash), false);
});

test("legacy URLs keep working; pending or lost tags fail closed and cannot be resumed", () => {
  assert.equal(resolveDeviceState(true, null), "active");
  assert.equal(resolveDeviceState(false, null), "paused");
  assert.equal(resolveDeviceState(true, "PENDING"), "pending");
  assert.equal(resolveDeviceState(true, "LOST"), "lost");
  assert.equal(resolveDeviceState(true, "CLAIMED"), "active");
  assert.equal(resolveDeviceState(false, "CLAIMED"), "paused");
  assert.equal(canResume(null), true);
  assert.equal(canResume("CLAIMED"), true);
  assert.equal(canResume("PENDING"), false);
  assert.equal(canResume("LOST"), false);
});
