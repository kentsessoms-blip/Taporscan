import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Settings, Users } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { notifications, platformIntegrations } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard";
import { PageHeader } from "@/components/dashboard/page-header";
import { IntegrationsManager, type IntegrationRow, type NotificationRow } from "@/components/dashboard/integrations-manager";
import { GoogleSyncManager, type GoogleCacheView } from "@/components/dashboard/google-sync-manager";
import { buttonClasses, Card } from "@/components/ui/primitives";
import { encryptionConfigured } from "@/lib/crypto";
import { emailConfigured, smsConfigured } from "@/lib/notifications";
import { INTEGRATION_PLATFORMS, integrationApiConfigured } from "@/lib/integrations";
import { getGoogleConnection, getGoogleReviewCache, publicGoogleConnection } from "@/lib/google-sync";
import { googleOAuthConfigured, googleReviewSyncEnabled, ratingMap } from "@/lib/google-provider";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ business?: string; google?: string }> }) {
  const user = await requireUser("/dashboard/settings");
  const params = await searchParams;
  const { selected: business } = await getDashboardContext(user, params.business);
  if (!business) {
    return <PageHeader eyebrow="Settings" title="Create a business listing first" description="Integration and notification settings are scoped to a business." actions={<Link href="/dashboard/new" className={buttonClasses()}>Add a business <ArrowRight className="h-4 w-4" /></Link>} />;
  }
  const [integrationRows, notificationRows, googleConnection, googleCache] = await Promise.all([
    db.select().from(platformIntegrations).where(eq(platformIntegrations.businessId, business.id)),
    db.select().from(notifications).where(eq(notifications.businessId, business.id)).orderBy(desc(notifications.createdAt)).limit(30),
    getGoogleConnection(business.id),
    business.isDemo ? Promise.resolve(null) : getGoogleReviewCache(business.id),
  ]);
  const cache: GoogleCacheView | null = googleCache ? {
    lastSyncedAt: googleCache.lastSyncedAt.toISOString(),
    count: googleCache.count, averageRating: googleCache.averageRating, cacheCount: googleCache.cacheCount,
    reviews: googleCache.reviews.map((review) => ({
      resource: review.name,
      reviewer: review.reviewer?.displayName || (review.reviewer?.isAnonymous ? "Anonymous Google reviewer" : "Google reviewer"),
      anonymous: Boolean(review.reviewer?.isAnonymous), rating: ratingMap[review.starRating] ?? 0,
      comment: review.comment ?? "", createdAt: review.createTime ?? null,
      reply: review.reviewReply?.comment ?? null, replyAt: review.reviewReply?.updateTime ?? null,
    })),
  } : null;
  const manualGoogleUrl = integrationRows.find((row) => row.platform === "google")?.accountUrl;
  const googleMapsUrl = manualGoogleUrl && /^https?:\/\//.test(manualGoogleUrl)
    ? manualGoogleUrl
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${business.name}, ${business.address}`)}`;
  const integrations: IntegrationRow[] = integrationRows.map((row) => ({
    id: row.id,
    platform: row.platform,
    status: row.status,
    accountName: row.accountName,
    accountUrl: row.accountUrl,
    scopes: row.scopes,
    lastSyncedAt: row.lastSyncedAt?.toISOString() ?? null,
    syncError: row.syncError,
  }));
  const delivery: NotificationRow[] = notificationRows.map((row) => ({
    id: row.id,
    channel: row.channel,
    kind: row.kind,
    recipient: row.recipient,
    status: row.status,
    error: row.error,
    createdAt: row.createdAt.toISOString(),
  }));
  const platforms = INTEGRATION_PLATFORMS.map((platform) => ({
    key: platform.key,
    name: platform.name,
    auth: platform.auth,
    note: platform.note,
    docsUrl: platform.docsUrl,
    apiConfigured: integrationApiConfigured(platform),
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Connections, delivery, and access."
        description="Keep the plumbing honest: link the platforms you use, see which providers are configured, and give the right teammates access."
        actions={<Link href={`/dashboard/team?business=${business.id}`} className={buttonClasses({ variant: "outline", size: "sm" })}><Users className="h-3.5 w-3.5" /> Team access</Link>}
      />
      <div className="mb-5 flex items-center gap-2 rounded-xl border border-line bg-surface/60 px-4 py-3 text-[11px] text-muted"><Settings className="h-3.5 w-3.5 text-brand" /> Changes to provider credentials are made on the server, never in the browser. Secret values are never displayed here.</div>
      {business.isDemo ? <Card className="mb-5 p-5"><p className="text-sm font-bold text-foreground">Demonstration business</p><p className="mt-1 text-xs leading-5 text-muted">API accounts cannot be connected for demonstration data. Create or claim a real business to authorize Google reviews. Manual listing links remain available below.</p></Card> : (
        <div className="mb-6">
          <GoogleSyncManager
            businessId={business.id} businessName={business.name}
            oauthConfigured={googleOAuthConfigured()} syncEnabled={googleReviewSyncEnabled()}
            connection={publicGoogleConnection(googleConnection)} cache={cache} googleMapsUrl={googleMapsUrl}
            initialError={params.google === "error" ? "Google authorization did not complete. Check server configuration and try again." : undefined}
            initialMessage={params.google === "connected" ? "Google authorization saved securely. Choose an authorized location below." : undefined}
          />
        </div>
      )}
      <IntegrationsManager businessId={business.id} platforms={platforms} integrations={integrations} notifications={delivery} emailReady={emailConfigured()} smsReady={smsConfigured()} encryptionReady={encryptionConfigured()} />
    </div>
  );
}
