export type ReviewInput = { rating: number; body: string; title?: string | null };
export type ReviewPriority = "CRITICAL" | "URGENT" | "NORMAL";
export type Assessment = {
  priority: ReviewPriority;
  topic: string;
  summary: string | null;
  draft: string | null;
  ai: boolean;
};

export function proAlerts(b: { plan: string; subscriptionStatus: string | null }) {
  return (b.plan === "PRO" || b.plan === "BUSINESS") &&
    (!b.subscriptionStatus || ["active", "trialing", "included"].includes(b.subscriptionStatus));
}

const rules: [string, RegExp][] = [
  ["safety", /\b(?:unsafe|dangerous|safety (?:risk|hazard|issue)|fire hazard|threatened|assaulted|food poisoning)\b/i],
  ["injury", /\b(?:injur(?:y|ed|ies)|hurt me|hospitalized|burned me|broke my|got hurt|cut my skin)\b/i],
  ["discrimination", /\b(?:discriminat(?:ion|ed|ory)|racis[tm]|sexist|racial slur|harass(?:ed|ment))\b/i],
  ["legal", /\b(?:suing|lawsuit|legal action|will sue|going to sue|contact(?:ing|ed) (?:my |a )?(?:attorney|lawyer))\b/i],
  ["billing", /\b(?:overcharg(?:ed|ing|e)|charged (?:me )?twice|double charged|hidden fees?|unauthorized charge|wrong amount)\b/i],
  ["waiting", /\b(?:waited (?:for )?(?:\d+|two|three|four|several) hours?|hours? late|long wait|kept me waiting)\b/i],
  ["communication", /\b(?:never (?:called|responded|showed)|no one called|nobody called|no response|ignored me)\b/i],
  ["service", /\b(?:rude|unprofessional|terrible|disappointed|unacceptable|refused to help|poor service)\b/i],
];
const critical = new Set(["safety","injury","discrimination","legal"]);

export function redactReview(text: string) {
  return text.replace(/https?:\/\/\S+|www\.\S+|\S+@\S+\.\S+|\+?\d[\d .()-]{7,}\d/gi,"[redacted]").slice(0,4200);
}

export function replyFallback(concern: boolean) {
  return concern
    ? "Thank you for letting us know. We’re sorry to hear about your experience. Please contact our team privately so we can look into what happened and follow up with you."
    : "Thank you for taking the time to share your experience. We appreciate your feedback.";
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string" || value.length > max) return null;
  const text = value.replace(/\s+/g," ").trim();
  return text.length >= 8 && !/https?:|www\.|@|\[redacted\]|\+?\d[\d .()-]{7,}\d/i.test(text) ? text : null;
}

export function assessReview(review: ReviewInput, pro: boolean, raw?: unknown): Assessment {
  const text = redactReview([review.title, review.body].filter(Boolean).join("\n"));
  const data = raw && typeof raw === "object" && pro ? raw as Record<string, unknown> : {};
  const evidence = typeof data.evidence === "string" ? data.evidence.trim() : "";
  const supported = data.complaint === true && evidence.length >= 3 && text.toLowerCase().includes(evidence.toLowerCase());
  const topic = supported && rules.some(([name]) => name === data.topic) ? String(data.topic) : null;
  const local = rules.find(([,pattern]) => pattern.test(text.replace(/\b(?:no|not|never|wasn't|weren't|was not|never felt|did not feel) (?:unsafe|overcharged|rude|dangerous|a long wait|hidden fees?|discrimination|disappointed)\b/gi,"")))?.[0];
  const reason = (local && critical.has(local) ? local : topic ?? local) ?? (supported || review.rating <= 3 ? "other" : "none");
  const priority = critical.has(reason) ? "CRITICAL" : reason !== "none" ? "URGENT" : "NORMAL";
  const concern = priority !== "NORMAL";
  const summary = pro && supported ? clean(data.summary,280) : null;
  const candidate = summary && clean(data.draft,750);
  const usable = candidate && !/\b(?:glad|delighted|thrilled|come back|visit again|see you again|guarantee|promise|will refund|free service|change your review|remove your review)\b/i.test(candidate);
  return { priority, topic: reason, summary, ai: Boolean(summary),
    draft: pro && concern ? (usable ? candidate : replyFallback(true)) : null };
}
