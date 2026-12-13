import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Tap or Scan" },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard");
  const { businesses } = await getDashboardContext(user);
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <DashboardShell
        user={{ name: user.name, email: user.email, role: user.role }}
        businesses={businesses.map((business) => ({
          id: business.id,
          name: business.name,
          slug: business.slug,
          status: business.status,
          tapScore: business.tapScore,
          plan: business.plan,
        }))}
      >
        {children}
      </DashboardShell>
    </Suspense>
  );
}
