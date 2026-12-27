import { and, desc, eq, getTableColumns } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, businessMembers, businesses, scanTagActivations, scanTags, users } from "@/lib/db/schema";
import { canActivate, canResume, issueActivationSecret, issueDeviceCode } from "@/lib/tap-credentials";
import { isDuplicateKeyError } from "@/lib/api";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type TagSettings = { label: string; type: "QR" | "NFC"; destination: "PROFILE" | "REVIEW" | "CARD" };
type TagPatch = { label?: string; destination?: TagSettings["destination"]; active?: boolean; markLost?: boolean };

export class TagLifecycleError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

// Current account and membership are checked under transaction row locks;
// staff retain their existing business-level rights. No cross-business claim.
async function assertScope(tx: Tx, actorId: string, businessId: string) {
  const [actor] = await tx.select({ role: users.role, status: users.status }).from(users).where(eq(users.id, actorId)).for("update");
  if (!actor || actor.status !== "ACTIVE") throw new TagLifecycleError("Sign in to manage tags.", 401);
  const [business] = await tx.select({ id: businesses.id }).from(businesses).where(eq(businesses.id, businessId)).for("update");
  if (!business) throw new TagLifecycleError("Business not found.", 404);
  if (actor.role !== "ADMIN") {
    const [membership] = await tx.select({ id: businessMembers.id }).from(businessMembers)
      .where(and(eq(businessMembers.userId, actorId), eq(businessMembers.businessId, businessId))).for("update");
    if (!membership) throw new TagLifecycleError("You do not have access to this tag.", 403);
  }
}

export async function listManagedTags(businessId: string) {
  return db.select({ ...getTableColumns(scanTags), activationState: scanTagActivations.state })
    .from(scanTags).leftJoin(scanTagActivations, eq(scanTags.id, scanTagActivations.tagId))
    .where(eq(scanTags.businessId, businessId)).orderBy(desc(scanTags.createdAt));
}

export async function createManagedTag(actorId: string, businessId: string, input: TagSettings) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = issueDeviceCode();
    const { secret, secretHash } = issueActivationSecret();
    try {
      return await db.transaction(async (tx) => {
        await assertScope(tx, actorId, businessId);
        const [record] = await tx.insert(scanTags).values({ ...input, businessId, code, active: false }).$returningId();
        await tx.insert(scanTagActivations).values({ tagId: record.id, state: "PENDING", secretHash });
        await tx.insert(auditLogs).values({ userId: actorId, action: "tag.created", entity: "scan_tag", entityId: record.id,
          details: { businessId, code, activationState: "PENDING" } });
        const [tag] = await tx.select().from(scanTags).where(eq(scanTags.id, record.id)).limit(1);
        return { tag: { ...tag, activationState: "PENDING" as const }, activationSecret: secret };
      });
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
  }
  throw new TagLifecycleError("Could not issue a unique code. Please try again.", 503);
}

async function lockTag(tx: Tx, actorId: string, tagId: string) {
  // First read the immutable business assignment, then acquire locks in the
  // same order as issuance; lock the specific tag and lifecycle before write.
  const [initial] = await tx.select({ businessId: scanTags.businessId }).from(scanTags).where(eq(scanTags.id, tagId)).limit(1);
  if (!initial) throw new TagLifecycleError("Tag not found.", 404);
  await assertScope(tx, actorId, initial.businessId);
  const [tag] = await tx.select().from(scanTags).where(eq(scanTags.id, tagId)).for("update");
  if (!tag || tag.businessId !== initial.businessId) throw new TagLifecycleError("Tag not found.", 404);
  const [activation] = await tx.select().from(scanTagActivations).where(eq(scanTagActivations.tagId, tagId)).for("update");
  return { tag, activation };
}

export async function activateManagedTag(actorId: string, tagId: string, secret: string) {
  return db.transaction(async (tx) => {
    const { activation } = await lockTag(tx, actorId, tagId);
    if (activation?.state !== "PENDING") throw new TagLifecycleError("This tag is not awaiting activation.", 409);
    if (!canActivate(activation.state, secret, activation.secretHash)) throw new TagLifecycleError("Invalid activation code.", 403);
    // A transaction lock ensures only one claimant can succeed. Erase the
    // verifier after claim; it can never be used again or returned to clients.
    await tx.update(scanTagActivations).set({ state: "CLAIMED", secretHash: null, claimedBy: actorId, claimedAt: new Date() })
      .where(and(eq(scanTagActivations.tagId, tagId), eq(scanTagActivations.state, "PENDING")));
    await tx.update(scanTags).set({ active: true }).where(eq(scanTags.id, tagId));
    await tx.insert(auditLogs).values({ userId: actorId, action: "tag.activated", entity: "scan_tag", entityId: tagId });
    return { message: "Tag activated." };
  });
}

export async function updateManagedTag(actorId: string, tagId: string, input: TagPatch) {
  return db.transaction(async (tx) => {
    const { tag, activation } = await lockTag(tx, actorId, tagId);
    const state = activation?.state ?? null;
    const { markLost, ...patch } = input;
    if (patch.active === true && (!canResume(state) || markLost)) throw new TagLifecycleError("Pending or lost tags cannot be resumed. Activate with the private code or issue a replacement.", 409);
    if (markLost) {
      if (state === "LOST") return { tag: { ...tag, activationState: state }, message: "Tag already retired." };
      if (activation) await tx.update(scanTagActivations).set({ state: "LOST", secretHash: null }).where(eq(scanTagActivations.tagId, tagId));
      else await tx.insert(scanTagActivations).values({ tagId, state: "LOST" });
      patch.active = false;
    }
    if (Object.keys(patch).length) await tx.update(scanTags).set(patch).where(eq(scanTags.id, tagId));
    const [updated] = await tx.select().from(scanTags).where(eq(scanTags.id, tagId)).limit(1);
    await tx.insert(auditLogs).values({ userId: actorId, action: markLost ? "tag.lost" : "tag.updated", entity: "scan_tag", entityId: tagId, details: patch });
    return { tag: { ...updated, activationState: markLost ? "LOST" : state }, message: markLost ? "Tag retired. Create a replacement if needed." : "Tag updated." };
  });
}
