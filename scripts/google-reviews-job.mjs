// Companion to the app in the private Compose network. A host scheduler
// can instead call the same protected POST once an hour.
const secret = process.env.CRON_SECRET;
if (!secret) throw new Error("A CRON_SECRET is needed for the Google reviews worker.");

async function run() {
  try {
    const response = await fetch("http://app:3000/api/cron/google-reviews", {
      method: "POST", headers: { Authorization: `Bearer ${secret}` },
      redirect: "error", signal: AbortSignal.timeout(300_000),
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const { enabled, synced, partial, deferred, purged, results } = await response.json();
    const failures = results?.filter(row => row.error).length ?? 0;
    console.log(JSON.stringify({ enabled, synced, partial, deferred, purged, failures }));
  } catch {
    console.error("Google reviews job failed. Check the app health and scheduler configuration.");
  } finally {
    setTimeout(run, 3_600_000);
  }
}
await run();
