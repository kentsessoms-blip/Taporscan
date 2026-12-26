import assert from "node:assert/strict";
import test from "node:test";
import { webSearch } from "../lib/web-search";

const keys = ["TMG_GATEWAY_TAPORSCAN_TOKEN", "WEB_SEARCH_PROVIDER", "BRAVE_SEARCH_API_KEY", "SERPER_API_KEY", "TAVILY_API_KEY"];

test("live web search is explicitly unconfigured when no provider key exists", async () => {
  const previous = new Map(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) delete process.env[key];

  const result = await webSearch("emergency roofer in San Rafael");

  assert.equal(result.configured, false);
  assert.equal(result.provider, null);
  assert.deepEqual(result.results, []);

  for (const key of keys) {
    const value = previous.get(key);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});
