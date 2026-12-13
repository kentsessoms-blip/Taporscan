"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ExternalLink, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { Button, Card, Input, Label, Textarea } from "@/components/ui/primitives";
import type { DigitalCard, LinkEntry } from "@/lib/db/schema";

const THEMES = [
  { value: "blue", label: "Brand blue", className: "from-[#07152f] via-[#0b3b8f] to-[#0B5CFF]" },
  { value: "green", label: "Trust green", className: "from-[#063e32] via-[#0a5c4a] to-[#0E9F6E]" },
  { value: "dark", label: "Midnight", className: "from-[#050912] via-[#0b1220] to-[#1e293b]" },
];

export function CardEditor({
  businessId,
  businessName,
  card,
  defaults,
}: {
  businessId: string;
  businessName: string;
  card: DigitalCard | null;
  defaults: { phone: string; email: string; website: string; socialLinks: LinkEntry[] };
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    headline: card?.headline ?? "",
    bio: card?.bio ?? "",
    phone: card?.phone ?? defaults.phone,
    email: card?.email ?? defaults.email,
    website: card?.website ?? defaults.website,
    theme: card?.theme ?? "blue",
    socialLinks: card?.socialLinks ?? defaults.socialLinks,
  });
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, businessId, socialLinks: form.socialLinks.filter((link) => link.label.trim() && link.url.trim()) }),
      });
      const data = (await response.json()) as { message?: string; error?: string; card?: { slug: string } };
      if (!response.ok) throw new Error(data.error ?? "Could not save the card.");
      setMessage(data.message ?? "Saved.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the card.");
    } finally {
      setPending(false);
    }
  }

  const theme = THEMES.find((item) => item.value === form.theme) ?? THEMES[0];

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <Card className="p-5">
        <form onSubmit={submit} className="space-y-4">
          <div><Label htmlFor="headline">Headline</Label><Input id="headline" value={form.headline} onChange={(event) => setForm({ ...form, headline: event.target.value })} maxLength={180} placeholder="Owner · Sunridge Solar" /><p className="mt-1 text-[10px] text-muted">A role, specialty, or short promise. Keep it under 60 characters.</p></div>
          <div><Label htmlFor="bio">Short bio</Label><Textarea id="bio" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} rows={3} maxLength={2000} placeholder="What you do and who you help, in two sentences." /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="phone">Phone</Label><Input id="phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div>
            <div><Label htmlFor="email">Email</Label><Input id="email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div>
          </div>
          <div><Label htmlFor="website">Website</Label><Input id="website" type="url" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} placeholder="https://" /></div>
          <div>
            <Label>Theme</Label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {THEMES.map((item) => (
                <button key={item.value} type="button" onClick={() => setForm({ ...form, theme: item.value })} className={`rounded-xl border p-2 text-left transition ${form.theme === item.value ? "border-brand ring-2 ring-brand/10" : "border-line hover:border-brand/30"}`}>
                  <span className={`block h-8 rounded-lg bg-gradient-to-br ${item.className}`} />
                  <span className="mt-1 block text-[10px] font-bold text-foreground">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2 border-t border-line pt-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Social links</p>
            {form.socialLinks.map((link, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                <Input value={link.label} onChange={(event) => setForm({ ...form, socialLinks: form.socialLinks.map((item, i) => i === index ? { ...item, label: event.target.value } : item) })} placeholder="LinkedIn" />
                <Input value={link.url} onChange={(event) => setForm({ ...form, socialLinks: form.socialLinks.map((item, i) => i === index ? { ...item, url: event.target.value } : item) })} placeholder="https://linkedin.com/in/..." />
                <button type="button" onClick={() => setForm({ ...form, socialLinks: form.socialLinks.filter((_, i) => i !== index) })} className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger" aria-label="Remove social link"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, socialLinks: [...form.socialLinks, { label: "", url: "" }] })}><Plus className="h-3.5 w-3.5" /> Add link</Button>
          </div>
          {message ? <p className="rounded-xl bg-success/10 px-3 py-2 text-xs font-semibold text-success">{message}</p> : null}
          {error ? <p className="rounded-xl bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">{error}</p> : null}
          <Button type="submit" disabled={pending}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save card</Button>
        </form>
      </Card>

      <div className="space-y-4">
        <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-lift ${theme.className}`}>
          <div className="absolute inset-0 opacity-15 grid-lines" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-sm font-extrabold">{businessName.split(" ").slice(0, 2).map((word) => word[0]).join("")}</span>
              <span className="rounded-full bg-white/15 px-2 py-1 text-[9px] font-bold uppercase tracking-wide">Digital card</span>
            </div>
            <p className="mt-8 text-[10px] text-white/60">{form.headline || "Owner · " + businessName}</p>
            <p className="mt-1 font-display text-xl font-extrabold">{businessName}</p>
            <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-white/70">{form.bio || "Your short bio appears here. Tell customers what you do and how to reach you."}</p>
            <div className="mt-6 flex gap-2 border-t border-white/15 pt-3 text-[9px] text-white/60">
              <span>{form.phone || "Phone"}</span><span>·</span><span>{form.email || "Email"}</span>
            </div>
          </div>
        </div>
        {card ? (
          <Link href={`/card/${card.slug}`} target="_blank" className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-bold text-foreground hover:bg-surface"><ExternalLink className="h-3.5 w-3.5" /> Open live card</Link>
        ) : (
          <p className="text-center text-[10px] text-muted">Save the card to create its public link and QR code.</p>
        )}
      </div>
    </div>
  );
}
