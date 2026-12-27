import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tapMemberIds } from "@/lib/db/schema";
import { isDuplicateKeyError } from "@/lib/api";
import { issueMemberId } from "@/lib/tap-credentials";

// Called only with the ID of the authenticated user, never a supplied request ID.
// Unique user_id and member_id constraints make concurrent first reads authoritative.
export async function ensureTapMemberId(userId: string): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const [existing] = await db.select({ memberId: tapMemberIds.memberId }).from(tapMemberIds).where(eq(tapMemberIds.userId, userId)).limit(1);
    if (existing) return existing.memberId;
    const memberId = issueMemberId();
    try {
      await db.insert(tapMemberIds).values({ userId, memberId });
      return memberId;
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      // Either another request allocated the same user's ID, or the random ID
      // collided. Read the user's winner first; never overwrite either record.
    }
  }
  const [winner] = await db.select({ memberId: tapMemberIds.memberId }).from(tapMemberIds).where(eq(tapMemberIds.userId, userId)).limit(1);
  if (winner) return winner.memberId;
  throw new Error("Could not allocate TapOrScan member ID");
}
