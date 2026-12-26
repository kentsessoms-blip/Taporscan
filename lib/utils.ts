import { clsx, type ClassValue } from "clsx";
import { formatDistanceToNow, format } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatDate(value: Date | string | number, pattern = "MMM d, yyyy") {
  return format(new Date(value), pattern);
}

export function timeAgo(value: Date | string | number) {
  return formatDistanceToNow(new Date(value), { addSuffix: true });
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// Client and server use the same public origin. Never print a loopback link
// on a customer's stand, even if an old development setting is still present.
export const LIVE_ORIGIN = "https://taporscan.app";

export function siteOrigin(configured: string | undefined, production: boolean) {
  const fallback = production ? LIVE_ORIGIN : "http://localhost:3000";
  try {
    const u = new URL(configured?.trim() || fallback);
    if (u.username || u.password || u.pathname !== "/" || u.search || u.hash) return fallback;
    const local = /^(localhost|127\..*|0\.0\.0\.0|\[::1\])$/i.test(u.hostname);
    if (production && (local || u.protocol !== "https:")) return fallback;
    return u.protocol === "https:" || (local && u.protocol === "http:") ? u.origin : fallback;
  } catch {
    return fallback;
  }
}

export function getSiteUrl() {
  return siteOrigin(process.env.NEXT_PUBLIC_SITE_URL, process.env.NODE_ENV === "production");
}

export function absoluteUrl(path: string) {
  return `${getSiteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function truncate(value: string, length = 140) {
  if (value.length <= length) return value;
  return `${value.slice(0, length).trimEnd()}...`;
}

export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}

export function percentage(part: number, total: number) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function csvEscape(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}
