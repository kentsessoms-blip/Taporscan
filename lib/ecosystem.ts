import { createHmac } from "node:crypto";

const endpoint = "https://adventurous-nexus-command-core.base44.app/api/public-routes/tmg-taporscan";
type Message = { role: "system" | "user" | "assistant"; content: string };
type Operations = {
  "brave.search": { input: { q: string }; result: { results: { title: string; url: string; snippet: string }[] } };
  "openrouter.chat": { input: { messages: Message[]; json: boolean }; result: { content: string } };
  "here.geocode": { input: { q: string }; result: { match: { label: string; city: string; state: string; postalCode: string; kind: string } | null } };
};

export function gatewayConfigured() {
  return (process.env.TMG_GATEWAY_TAPORSCAN_TOKEN?.trim().length ?? 0) >= 32;
}

export async function ecosystem<K extends keyof Operations>(
  op: K, input: Operations[K]["input"], source: string,
): Promise<Operations[K]["result"]> {
  const token = process.env.TMG_GATEWAY_TAPORSCAN_TOKEN?.trim();
  if (!token || !gatewayConfigured()) throw new Error("The Ecosystem connection is not configured.");
  const actor = createHmac("sha256", token).update("taporscan:" + source).digest("hex");
  const response = await fetch(endpoint, {
    method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(25_000),
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ app: "taporscan", actor, op, input }),
  });
  if (!response.ok) throw new Error(`Ecosystem request unavailable (${response.status}).`);
  const result = await response.json();
  if (!result?.ok) throw new Error("Ecosystem returned no result.");
  return result;
}
