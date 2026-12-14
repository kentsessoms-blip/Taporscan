"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Shield, Trash2, UserPlus } from "lucide-react";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { initials } from "@/lib/utils";

export type TeamMemberRow = {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  isDemo: boolean;
  createdAt: string;
};

export function TeamManager({ businessId, members, currentUserId }: { businessId: string; members: TeamMemberRow[]; currentUserId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"OWNER" | "STAFF">("STAFF");
  const [pending, setPending] = useState(false);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const response = await fetch("/api/team", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId, email, role }) });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not add team member.");
      toast({ title: "Access granted", description: data.message, tone: "success" });
      setEmail("");
      setRole("STAFF");
      router.refresh();
    } catch (error) {
      toast({ title: "Could not add team member", description: error instanceof Error ? error.message : "Try again.", tone: "error" });
    } finally {
      setPending(false);
    }
  }

  async function update(memberId: string, nextRole: "OWNER" | "STAFF") {
    const response = await fetch("/api/team", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId, memberId, role: nextRole }) });
    const data = (await response.json()) as { error?: string };
    if (response.ok) { toast({ title: "Role updated", tone: "success" }); router.refresh(); }
    else toast({ title: "Could not update role", description: data.error, tone: "error" });
  }

  async function remove(memberId: string) {
    if (!window.confirm("Remove this person's access to the business?")) return;
    const response = await fetch(`/api/team?businessId=${businessId}&memberId=${memberId}`, { method: "DELETE" });
    const data = (await response.json()) as { error?: string };
    if (response.ok) { toast({ title: "Access removed", tone: "success" }); router.refresh(); }
    else toast({ title: "Could not remove access", description: data.error, tone: "error" });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
      <Card className="p-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-foreground"><UserPlus className="h-4 w-4 text-brand" /> Add a teammate</h2>
        <p className="mt-1 text-xs leading-5 text-muted">They need a TapOrScan account first. Owners can manage billing, profiles, and team access. Staff can manage reviews, leads, and content.</p>
        <form onSubmit={add} className="mt-4 space-y-3">
          <div><Label htmlFor="team-email">Account email</Label><Input id="team-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="teammate@business.com" /></div>
          <div><Label htmlFor="team-role">Role</Label><select id="team-role" value={role} onChange={(event) => setRole(event.target.value as "OWNER" | "STAFF")} className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm"><option value="STAFF">Staff</option><option value="OWNER">Owner</option></select></div>
          <Button type="submit" className="w-full" disabled={pending}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />} {pending ? "Granting access..." : "Grant access"}</Button>
        </form>
        <div className="mt-4 rounded-xl bg-surface p-3 text-[10px] leading-4 text-muted"><strong className="text-foreground">Permission note:</strong> every business member can view that business only. Admin accounts can view all businesses. Use one owner account per organization and staff accounts for the people doing the daily work.</div>
      </Card>
      <Card className="overflow-hidden">
        <div className="border-b border-line p-5"><h2 className="font-display text-lg font-extrabold text-foreground">People with access</h2><p className="mt-1 text-xs text-muted">{members.length} {members.length === 1 ? "member" : "members"}</p></div>
        <div className="divide-y divide-line">
          {members.map((member) => (
            <div key={member.id} className="flex flex-wrap items-center gap-3 p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">{initials(member.name)}</span>
              <div className="min-w-0 flex-1"><p className="text-xs font-bold text-foreground">{member.name}{member.userId === currentUserId ? " (you)" : ""}{member.isDemo ? " · demo" : ""}</p><p className="text-[10px] text-muted">{member.email}</p></div>
              <select value={member.role} onChange={(event) => update(member.id, event.target.value as "OWNER" | "STAFF")} className="h-8 rounded-lg border border-line bg-card px-2 text-[10px] font-bold"><option value="OWNER">Owner</option><option value="STAFF">Staff</option></select>
              {member.userId !== currentUserId ? <button type="button" onClick={() => remove(member.id)} className="rounded-lg p-1.5 text-muted hover:bg-danger/10 hover:text-danger" aria-label="Remove access"><Trash2 className="h-3.5 w-3.5" /></button> : null}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
