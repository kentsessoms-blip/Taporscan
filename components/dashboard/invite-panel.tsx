"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Link2, Loader2, Mail, MessageSquare, Send } from "lucide-react";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { timeAgo } from "@/lib/utils";

export type InvitationRow = {
  id: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  channel: string;
  status: string;
  token: string;
  lastError: string | null;
  createdAt: string;
};

const statusTone: Record<string, string> = {
  CREATED: "bg-surface text-muted",
  SENT: "bg-success/10 text-success",
  FAILED: "bg-danger/10 text-danger",
  COMPLETED: "bg-brand text-white",
  EXPIRED: "bg-warning/10 text-warning",
};

export function InvitePanel({ businessId, invitations }: { businessId: string; invitations: InvitationRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [channel, setChannel] = useState<"EMAIL" | "SMS" | "LINK">("EMAIL");
  const [pending, setPending] = useState(false);
  const [latest, setLatest] = useState<{ link: string; message: string; error: string | null } | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setLatest(null);
    try {
      const response = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, customerName: name, customerEmail: email, customerPhone: phone, channel }),
      });
      const data = (await response.json()) as {
        invitation?: { link: string };
        message?: string;
        delivery?: string | null;
        error?: string;
      };
      if (!response.ok || !data.invitation) throw new Error(data.error ?? "Could not create invitation.");
      setLatest({ link: data.invitation.link, message: data.message ?? "Invitation created.", error: data.delivery ?? null });
      setName("");
      setEmail("");
      setPhone("");
      router.refresh();
    } catch (error) {
      toast({ title: "Could not create invitation", description: error instanceof Error ? error.message : "Try again.", tone: "error" });
    } finally {
      setPending(false);
    }
  }

  async function copy(link: string) {
    await navigator.clipboard.writeText(link);
    toast({ title: "Review link copied", tone: "success" });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <Card className="p-5">
        <h2 className="font-display text-lg font-extrabold text-foreground">Ask for the review</h2>
        <p className="mt-1 text-xs leading-5 text-muted">Send a personal link by email or SMS. Every link is unique and ties the completed review back to this customer.</p>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <div><Label htmlFor="invite-name">Customer name</Label><Input id="invite-name" value={name} onChange={(event) => setName(event.target.value)} required placeholder="Jordan Lee" /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><Label htmlFor="invite-email">Email</Label><Input id="invite-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="jordan@example.com" /></div>
            <div><Label htmlFor="invite-phone">Mobile</Label><Input id="invite-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+1 415 555 0100" /></div>
          </div>
          <div>
            <Label>Delivery method</Label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "EMAIL" as const, label: "Email", icon: Mail },
                { key: "SMS" as const, label: "SMS", icon: MessageSquare },
                { key: "LINK" as const, label: "Copy link", icon: Link2 },
              ].map((item) => (
                <button key={item.key} type="button" onClick={() => setChannel(item.key)} className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-[11px] font-bold transition ${channel === item.key ? "border-brand bg-brand-50 text-brand" : "border-line bg-card text-muted hover:text-foreground"}`}>
                  <item.icon className="h-3.5 w-3.5" /> {item.label}
                </button>
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={pending}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {pending ? "Creating..." : channel === "LINK" ? "Create review link" : "Send invitation"}</Button>
        </form>
        {latest ? (
          <div className={`mt-4 rounded-xl border p-3 ${latest.error ? "border-warning/30 bg-warning/5" : "border-success/25 bg-success/5"}`}>
            <p className="text-[11px] font-bold text-foreground">{latest.message}</p>
            {latest.error ? <p className="mt-1 text-[10px] leading-4 text-warning">{latest.error}</p> : null}
            <div className="mt-2 flex gap-2">
              <input readOnly value={latest.link} className="h-8 min-w-0 flex-1 rounded-lg border border-line bg-card px-2 text-[10px] text-muted" />
              <Button type="button" size="sm" variant="outline" onClick={() => copy(latest.link)}><Copy className="h-3 w-3" /> Copy</Button>
            </div>
          </div>
        ) : null}
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-line p-5">
          <h2 className="font-display text-lg font-extrabold text-foreground">Invitation history</h2>
          <p className="mt-1 text-xs text-muted">Delivery status and completed reviews, newest first.</p>
        </div>
        <div className="max-h-[620px] divide-y divide-line overflow-y-auto">
          {invitations.length === 0 ? <p className="p-6 text-center text-xs text-muted">No invitations yet. Create the first one to start building reviews.</p> : invitations.map((invitation) => (
            <div key={invitation.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-foreground">{invitation.customerName}</p>
                  <p className="mt-0.5 text-[10px] text-muted">{invitation.channel} · {invitation.customerEmail ?? invitation.customerPhone ?? "link only"} · {timeAgo(invitation.createdAt)}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase ${statusTone[invitation.status] ?? statusTone.CREATED}`}>{invitation.status}</span>
              </div>
              {invitation.lastError ? <p className="mt-2 text-[10px] leading-4 text-danger">{invitation.lastError}</p> : null}
              <button type="button" onClick={() => copy(`${window.location.origin}/review/${invitation.token}`)} className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-brand hover:underline"><Copy className="h-3 w-3" /> Copy review link</button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
