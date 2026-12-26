import { ecosystem, gatewayConfigured } from "@/lib/ecosystem";
import { getSiteUrl } from "@/lib/utils";

export type WebSource = {
  title: string;
  url: string;
  snippet: string;
  domain: string;
};

export type WebSearchResult = {
  configured: boolean;
  provider: string | null;
  results: WebSource[];
  error?: string;
};

function domainFor(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function cleanResults(items: { title?: string; url?: string; snippet?: string }[]) {
  const seen = new Set<string>();
  const siteHost = domainFor(getSiteUrl());
  return items
    .filter((item): item is { title: string; url: string; snippet?: string } => Boolean(item.title && item.url && /^https?:\/\//i.test(item.url)))
    .filter((item) => {
      const host = domainFor(item.url);
      if (!host || host === siteHost || seen.has(item.url)) return false;
      seen.add(item.url);
      return true;
    })
    .slice(0, 5)
    .map((item) => ({
      title: item.title.slice(0, 180),
      url: item.url,
      snippet: (item.snippet ?? "").replace(/\s+/g, " ").slice(0, 320),
      domain: domainFor(item.url),
    }));
}

async function braveSearch(query: string, actor = "directory"): Promise<WebSource[]> {
  if (gatewayConfigured()) return cleanResults((await ecosystem("brave.search", { q: query }, actor)).results);
  const params = new URLSearchParams({ q: query, count: "5", safesearch: "moderate" });
  const response = await fetch(`https://api.search.brave.com/res/v1/web/search?${params.toString()}`, {
    headers: {
      Accept: "application/json",
      "X-Subscription-Token": process.env.BRAVE_SEARCH_API_KEY ?? "",
    },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Brave Search returned HTTP ${response.status}`);
  const data = (await response.json()) as {
    web?: { results?: { title?: string; url?: string; description?: string }[] };
  };
  return cleanResults((data.web?.results ?? []).map((item) => ({ title: item.title, url: item.url, snippet: item.description })));
}

async function serperSearch(query: string): Promise<WebSource[]> {
  const response = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": process.env.SERPER_API_KEY ?? "",
    },
    body: JSON.stringify({ q: query, num: 5 }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Serper returned HTTP ${response.status}`);
  const data = (await response.json()) as {
    organic?: { title?: string; link?: string; snippet?: string }[];
  };
  return cleanResults((data.organic ?? []).map((item) => ({ title: item.title, url: item.link, snippet: item.snippet })));
}

async function tavilySearch(query: string): Promise<WebSource[]> {
  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY ?? "",
      query,
      max_results: 5,
      search_depth: "basic",
      include_answer: false,
    }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Tavily returned HTTP ${response.status}`);
  const data = (await response.json()) as {
    results?: { title?: string; url?: string; content?: string }[];
  };
  return cleanResults((data.results ?? []).map((item) => ({ title: item.title, url: item.url, snippet: item.content })));
}

/**
 * Live web search is optional. Without a provider key the AI search continues
 * to use the TapOrScan directory and labels web context as unavailable.
 */
export async function webSearch(query: string, actor = "directory"): Promise<WebSearchResult> {
  const requested = (process.env.WEB_SEARCH_PROVIDER ?? "").toLowerCase();
  const providers = [
    { key: "brave", available: gatewayConfigured() || Boolean(process.env.BRAVE_SEARCH_API_KEY), run: (q: string) => braveSearch(q, actor) },
    { key: "serper", available: Boolean(process.env.SERPER_API_KEY), run: serperSearch },
    { key: "tavily", available: Boolean(process.env.TAVILY_API_KEY), run: tavilySearch },
  ];
  const provider = requested
    ? providers.find((item) => item.key === requested && item.available)
    : providers.find((item) => item.available);

  if (!provider) {
    return { configured: false, provider: null, results: [] };
  }

  try {
    const results = await provider.run(query);
    return { configured: true, provider: provider.key, results };
  } catch (error) {
    return {
      configured: true,
      provider: provider.key,
      results: [],
      error: error instanceof Error ? error.message.slice(0, 160) : "Live web search failed.",
    };
  }
}
