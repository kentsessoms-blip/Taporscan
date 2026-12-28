const labels = {
  safety: "safety", injury: "injury", discrimination: "discrimination", legal: "legal concerns",
  billing: "billing", waiting: "wait times", communication: "communication", service: "service", other: "other concerns",
};

export function complaintTrends(rows: { topic: string; total: number | string; critical: number | string }[]) {
  const counts = new Map<string, number>();
  let flagged = 0, critical = 0;
  for (const row of rows) {
    const topic = Object.hasOwn(labels, row.topic) ? row.topic : "other";
    counts.set(topic, (counts.get(topic) ?? 0) + Number(row.total));
    flagged += Number(row.total);
    critical += Number(row.critical);
  }
  const metrics: Record<string,number> = { flaggedReviews: flagged, criticalReviews: critical };
  const details = [...counts].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0])).map(([topic, n]) => {
    metrics["complaint_" + topic] = n;
    return n + (n === 1 ? " review" : " reviews") + " flagged for " + labels[topic as keyof typeof labels];
  });
  const summary = flagged
    ? "TapOrScan flagged " + flagged + (flagged === 1 ? " review" : " reviews") + " this month, including " + critical +
      " marked critical. " + details.join(", ") + ". Check the original reviews before drawing conclusions."
    : "No TapOrScan reviews were flagged this month.";
  return { metrics, summary };
}
