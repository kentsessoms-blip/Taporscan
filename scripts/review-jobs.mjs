import { setTimeout as pause } from "node:timers/promises";

if (!process.env.CRON_SECRET) throw new Error("CRON_SECRET required");
async function trigger(job) {
  try {
    const res = await fetch("http://app:3000/api/cron/" + job, {
      method:"POST", headers:{authorization:"Bearer " + process.env.CRON_SECRET},
      signal:AbortSignal.timeout(300000), redirect:"error",
    });
    const result = await res.json();
    if (!res.ok || result.results?.some(row => row.error)) throw new Error();
    console.log(job,"completed",result.sent ?? result.emailed);
    return true;
  } catch {
    console.error(job,"did not complete. Check the app and delivery logs.");
    return false;
  }
}
let monthlyDone = "";
for (;;) {
  const start = Date.now();
  const now = new Date(start);
  await trigger("review-reminders");
  const month = now.toISOString().slice(0,7);
  if (process.env.RUN_MONTHLY_REPORTS === "true" && now.getUTCDate() === 1 &&
      now.getUTCHours() >= 8 && monthlyDone !== month) {
    // Only one attempt per month per scheduler process, even if some recipients fail.
    monthlyDone = month;
    await trigger("monthly-reports");
  }
  await pause(Math.max(1000,start + 900000 - Date.now()));
}
