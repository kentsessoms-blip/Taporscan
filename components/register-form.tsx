"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2, UserPlus } from "lucide-react";
import { Button, Input, Label } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function RegisterForm({ plan }: { plan?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [accountType, setAccountType] = useState<"customer" | "owner">(plan ? "owner" : "customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!agreed) {
      setError("Please agree to the review and ranking policies.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          businessName: accountType === "owner" ? businessName.trim() || undefined : undefined,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not create the account");
      toast({ title: "Account created", description: accountType === "owner" ? "Let's build your business profile." : "Welcome to Tap or Scan.", tone: "success" });
      if (accountType === "owner") {
        const params = new URLSearchParams();
        if (businessName.trim()) params.set("name", businessName.trim());
        if (plan) params.set("plan", plan);
        router.push(`/dashboard/new?${params.toString()}`);
      } else {
        router.push("/");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-surface p-1">
        {[
          { key: "customer", label: "I'm looking for a business" },
          { key: "owner", label: "I own a business" },
        ].map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => setAccountType(option.key as "customer" | "owner")}
            className={cn(
              "rounded-lg px-2 py-2.5 text-xs font-semibold transition",
              accountType === option.key ? "bg-card text-foreground shadow-sm" : "text-muted hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {plan ? (
        <p className="mb-4 rounded-xl border border-brand/20 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 dark:text-brand">
          Selected plan: {plan}. You will create your free profile first, then confirm billing in the dashboard.
        </p>
      ) : null}

      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="register-name">Your name</Label>
          <Input id="register-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="First and last name" autoComplete="name" required />
        </div>
        {accountType === "owner" ? (
          <div>
            <Label htmlFor="register-business">Business name (optional)</Label>
            <Input id="register-business" value={businessName} onChange={(event) => setBusinessName(event.target.value)} placeholder="e.g. Sunridge Solar" maxLength={160} />
            <p className="mt-1 text-[10px] text-muted">You can add the address, category, and photos in the next step.</p>
          </div>
        ) : null}
        <div>
          <Label htmlFor="register-email">Email</Label>
          <Input id="register-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required />
        </div>
        <div>
          <Label htmlFor="register-password">Password</Label>
          <div className="relative">
            <Input id="register-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" autoComplete="new-password" minLength={8} className="pr-11" required />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3 text-muted hover:text-foreground" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-muted">
          <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className="mt-0.5 h-4 w-4 rounded border-line text-brand focus:ring-brand" />
          <span>I agree to the <Link href="/terms" className="font-semibold text-brand hover:underline">terms</Link>, <Link href="/privacy" className="font-semibold text-brand hover:underline">privacy policy</Link>, and <Link href="/how-reviews-work" className="font-semibold text-brand hover:underline">review policy</Link>.</span>
        </label>
        {error ? <p className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-xs font-medium text-danger">{error}</p> : null}
        <Button type="submit" disabled={loading} className="w-full" size="lg">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          {loading ? "Creating account..." : accountType === "owner" ? "Create free business account" : "Create account"}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Already have an account? <Link href="/login" className="font-semibold text-brand hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
