import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/login-form";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Sign in",
  description: "Sign in to your Tap or Scan account to manage a business profile, reply to reviews, or track your TapScore.",
  path: "/login",
  noIndex: true,
});

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getCurrentUser();
  const params = await searchParams;
  if (user) redirect(safeRedirectPath(params.next, user.role === "ADMIN" ? "/admin" : "/dashboard"));
  const next = safeRedirectPath(params.next, "");

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to Tap or Scan"
      subtitle="Manage your profile, respond to reviews, and keep your local reputation moving."
      footer={
        <p className="text-xs leading-5">
          By signing in, you agree to the review policy and ranking rules. Demo accounts are seeded for local evaluation only.
        </p>
      }
    >
      <LoginForm next={next || undefined} />
    </AuthShell>
  );
}
