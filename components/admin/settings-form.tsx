"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { Button, Card, Input, Label } from "@/components/ui/primitives";

const FIELDS = [
  { key: "site_name", label: "Site name", hint: "Public brand name." },
  { key: "support_email", label: "Support email", hint: "Shown on contact and legal pages." },
  { key: "verification_sla_days", label: "Verification SLA (days)", hint: "Target review time." },
  { key: "ad_min_budget_cents", label: "Ad minimum (cents)", hint: "Minimum campaign budget." },
  { key: "merch_shipping_flat_cents", label: "Flat shipping (cents)", hint: "Used at merch checkout." },
  { key: "review_moderation", label: "Review moderation", hint: "reports_first or pre_moderation." },
  { key: "ai_enabled", label: "AI enabled", hint: "true or false. Falls back to keyword search when false." },
];

export function SettingsForm({ values }: { values: Record<string, string> }) {
  const router = useRouter();
  const [form, setForm] = useState(() => Object.fromEntries(FIELDS.map((field) => [field.key, values[field.key] ?? ""])));
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings: form }) });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save settings.");
      setMessage(data.message ?? "Settings saved.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save settings.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <Card className="p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <div key={field.key}>
              <Label htmlFor={field.key}>{field.label}</Label>
              <Input id={field.key} value={form[field.key] ?? ""} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} />
              <p className="mt-1 text-[10px] text-muted">{field.hint}</p>
            </div>
          ))}
        </div>
        {message ? <p className="mt-4 rounded-lg bg-success/10 px-3 py-2 text-xs font-semibold text-success">{message}</p> : null}
        {error ? <p className="mt-4 rounded-lg bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">{error}</p> : null}
        <Button type="submit" disabled={pending} className="mt-4">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save settings</Button>
      </Card>
    </form>
  );
}
