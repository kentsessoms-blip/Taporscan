import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { RegisterForm } from "@/components/register-form";
import { getCurrentUser } from "@/lib/auth";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Create an account",
  description: "Create a free Tap or Scan account to find trusted local businesses or claim a business profile.",
  path: "/register",
  noIndex: true,
});

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
  const params = await searchParams;
  const plan = params.plan === "PRO" || params.plan === "BUSINESS" ? params.plan : undefined;

  return (
    <AuthShell
      eyebrow="Join Tap or Scan"
      title="Create your free account"
      subtitle="Find a business you can trust, or start building a profile that shows customers what you have earned."
      footer={
        <p className="text-xs leading-5">
          Free accounts include a personalized profile, reviews, owner replies, and a basic TapScore. Paid plans are optional.
        </p>
      }
    >
      <RegisterForm plan={plan} />
    </AuthShell>
  );
}
