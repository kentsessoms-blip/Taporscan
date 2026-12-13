"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { Button, Input, Label } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { DEMO_ACCOUNTS } from "@/lib/constants";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { next?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not sign in");
      toast({ title: "Signed in", description: "Welcome back to Tap or Scan.", tone: "success" });
      router.push(next || data.next || "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="login-email">Email</Label>
          <Input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required />
        </div>
        <div>
          <Label htmlFor="login-password">Password</Label>
          <div className="relative">
            <Input id="login-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" autoComplete="current-password" className="pr-11" required />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3 text-muted hover:text-foreground" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {error ? <p className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-xs font-medium text-danger">{error}</p> : null}
        <Button type="submit" disabled={loading} className="w-full" size="lg">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <div className="mt-5 rounded-xl border border-line bg-surface/60 p-3">
        <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Demo accounts</p>
        <div className="mt-2 grid gap-1.5">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => { setEmail(account.email); setPassword(account.password); setError(""); }}
              className="flex items-center justify-between rounded-lg bg-card px-3 py-2 text-left text-xs transition hover:shadow-sm"
            >
              <span>
                <span className="font-semibold text-foreground">{account.label}</span>
                <span className="ml-2 text-muted">{account.email}</span>
              </span>
              <span className="text-[10px] font-bold text-brand">Use</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-center text-sm text-muted">
        New to Tap or Scan? <Link href="/register" className="font-semibold text-brand hover:underline">Create an account</Link>
      </p>
    </div>
  );
}
