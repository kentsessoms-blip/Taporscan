import assert from "node:assert/strict";
import test from "node:test";
import { isDuplicateKeyError } from "../lib/api";

test("recognizes a direct MySQL duplicate-key error", () => {
  const error = Object.assign(new Error("Duplicate entry 'FLOW10' for key 'coupons.business_code'"), {
    code: "ER_DUP_ENTRY",
    errno: 1062,
  });
  assert.equal(isDuplicateKeyError(error), true);
});

test("recognizes a duplicate-key error wrapped by a query layer", () => {
  const cause = Object.assign(new Error("Duplicate entry 'FLOW10' for key 'coupons.business_code'"), {
    code: "ER_DUP_ENTRY",
    errno: 1062,
  });
  const wrapped = new Error("Failed query: insert into coupons", { cause });
  assert.equal(isDuplicateKeyError(wrapped), true);
});

test("does not treat unrelated errors as duplicates", () => {
  assert.equal(isDuplicateKeyError(new Error("Connection lost")), false);
  assert.equal(isDuplicateKeyError(null), false);
});
