"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Loader2, Plus, Tag, Trash2 } from "lucide-react";
import { Button, Card, Input, Label, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

export type CouponRow = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  discountType: string;
  discountValue: string;
  terms: string | null;
  active: boolean;
  redemptions: number;
  maxRedemptions: number | null;
  endsAt: string | null;
};

export function CouponsManager({ businessId, coupons }: { businessId: string; coupons: CouponRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(coupons.length === 0);
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState({ code: "", title: "", description: "", discountType: "PERCENT", discountValue: "10", terms: "", endsAt: "", maxRedemptions: "" });

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const response = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, ...form, endsAt: form.endsAt || undefined, maxRedemptions: form.maxRedemptions || undefined }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not publish coupon.");
      toast({ title: "Coupon published", description: data.message, tone: "success" });
      setForm({ code: "", title: "", description: "", discountType: "PERCENT", discountValue: "10", terms: "", endsAt: "", maxRedemptions: "" });
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast({ title: "Could not publish coupon", description: error instanceof Error ? error.message : "Try again.", tone: "error" });
    } finally {
      setPending(false);
    }
  }

  async function update(id: string, payload: Record<string, unknown>) {
    const response = await fetch("/api/coupons", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, businessId, ...payload }) });
    if (response.ok) router.refresh();
    else toast({ title: "Could not update coupon", tone: "error" });
  }

  async function remove(id: string) {
    if (!window.confirm("Remove this coupon? This cannot be undone.")) return;
    const response = await fetch(`/api/coupons?id=${id}&businessId=${businessId}`, { method: "DELETE" });
    if (response.ok) { toast({ title: "Coupon removed", tone: "success" }); router.refresh(); }
    else toast({ title: "Could not remove coupon", tone: "error" });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="font-display text-lg font-extrabold text-foreground">Coupons and offers</h2><p className="text-xs text-muted">Active offers appear on your public profile and digital card.</p></div>
        <Button type="button" size="sm" onClick={() => setOpen((value) => !value)}><Plus className="h-3.5 w-3.5" /> {open ? "Close" : "New coupon"}</Button>
      </div>
      {open ? (
        <Card className="p-5">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2">
            <div><Label htmlFor="coupon-code">Code</Label><Input id="coupon-code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} required placeholder="SPRING20" /></div>
            <div><Label htmlFor="coupon-title">Offer title</Label><Input id="coupon-title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required placeholder="20% off a first service" /></div>
            <div><Label htmlFor="coupon-type">Discount type</Label><select id="coupon-type" value={form.discountType} onChange={(event) => setForm({ ...form, discountType: event.target.value })} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm"><option value="PERCENT">Percent off</option><option value="FIXED">Dollar amount off</option></select></div>
            <div><Label htmlFor="coupon-value">{form.discountType === "PERCENT" ? "Percent" : "Dollars"}</Label><Input id="coupon-value" type="number" min="0" step="0.01" value={form.discountValue} onChange={(event) => setForm({ ...form, discountValue: event.target.value })} required /></div>
            <div className="sm:col-span-2"><Label htmlFor="coupon-description">Short description</Label><Textarea id="coupon-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="min-h-[72px]" placeholder="What is included, and who is it for?" /></div>
            <div><Label htmlFor="coupon-ends">End date (optional)</Label><Input id="coupon-ends" type="date" value={form.endsAt} onChange={(event) => setForm({ ...form, endsAt: event.target.value })} /></div>
            <div><Label htmlFor="coupon-max">Maximum redemptions (optional)</Label><Input id="coupon-max" type="number" min="1" value={form.maxRedemptions} onChange={(event) => setForm({ ...form, maxRedemptions: event.target.value })} placeholder="Unlimited" /></div>
            <div className="sm:col-span-2"><Label htmlFor="coupon-terms">Terms (optional)</Label><Input id="coupon-terms" value={form.terms} onChange={(event) => setForm({ ...form, terms: event.target.value })} placeholder="One per customer. Cannot be combined with other offers." /></div>
            <div className="sm:col-span-2"><Button type="submit" disabled={pending}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Tag className="h-4 w-4" />} {pending ? "Publishing..." : "Publish offer"}</Button></div>
          </form>
        </Card>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {coupons.map((coupon) => (
          <Card key={coupon.id} className={`p-4 ${coupon.active ? "border-brand/20" : "opacity-70"}`}>
            <div className="flex items-start justify-between gap-2">
              <div><span className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-1 font-mono text-xs font-extrabold text-brand">{coupon.code}</span><p className="mt-2 text-sm font-bold text-foreground">{coupon.title}</p><p className="mt-1 text-[11px] text-muted">{coupon.discountType === "PERCENT" ? `${Number(coupon.discountValue)}% off` : `$${Number(coupon.discountValue).toFixed(2)} off`}{coupon.description ? ` · ${coupon.description}` : ""}</p></div>
              <button type="button" onClick={() => remove(coupon.id)} className="rounded-lg p-1.5 text-muted hover:bg-danger/10 hover:text-danger" aria-label="Remove coupon"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
              <div className="flex items-center gap-2 text-[10px] text-muted"><span className="font-bold text-foreground">{coupon.redemptions}</span> redeemed{coupon.maxRedemptions ? ` of ${coupon.maxRedemptions}` : ""} · {coupon.endsAt ? `ends ${new Date(coupon.endsAt).toLocaleDateString()}` : "no end date"}</div>
              <div className="flex gap-1.5"><button type="button" onClick={() => { navigator.clipboard.writeText(coupon.code); toast({ title: "Coupon code copied", tone: "success" }); }} className="rounded-lg p-1.5 text-muted hover:text-brand" aria-label="Copy code"><Copy className="h-3.5 w-3.5" /></button><button type="button" onClick={() => update(coupon.id, { active: !coupon.active })} className={`rounded-full px-2 py-1 text-[9px] font-extrabold uppercase ${coupon.active ? "bg-success/10 text-success" : "bg-surface text-muted"}`}>{coupon.active ? "Active" : "Paused"}</button></div>
            </div>
          </Card>
        ))}
        {!coupons.length ? <p className="rounded-2xl border border-dashed border-line p-6 text-center text-xs text-muted sm:col-span-2">No offers yet. A simple first-visit coupon is a good place to start.</p> : null}
      </div>
    </div>
  );
}
