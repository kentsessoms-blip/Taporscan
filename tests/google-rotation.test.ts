import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db, closeDb } from "../lib/db";
import * as s from "../lib/db/schema";
import { encryptSecret } from "../lib/crypto";
import { nextGoogleSyncBatch, syncGoogleReviews, getGoogleConnection, getGoogleReviewCache } from "../lib/google-sync";
import { newId } from "../lib/ids";

test("nine shops rotate past errors, skip active jobs and resume a six-page Google view", {
  skip: process.env.RUN_DATABASE_TESTS !== "true", timeout: 60_000,
}, async () => {
  const url = new URL(process.env.DATABASE_URL ?? "");
  assert.ok(["127.0.0.1","localhost","[::1]"].includes(url.hostname) && /test/i.test(url.pathname),
    "Use a private test database for the rotation test");
  const token = newId();
  const ids = Array.from({length:10}, () => newId());
  const connections = ids.map(() => newId());
  const prev = {...process.env};
  process.env.GOOGLE_REVIEW_SYNC_ENABLED = "true";
  process.env.GOOGLE_CLIENT_ID = "test-only";
  process.env.GOOGLE_CLIENT_SECRET = "test-only";
  process.env.INTEGRATION_ENCRYPTION_KEY = randomBytes(32).toString("hex");
  try {
    await db.insert(s.cities).values({ id:token,slug:token,name:"Raleigh",state:"North Carolina",stateCode:"NC" });
    await db.insert(s.categories).values({ id:token,slug:token,name:"Pilot "+token,description:"Private test" });
    await db.insert(s.users).values({ id:token,name:"Test Owner",email:token+"@example.test",passwordHash:"disabled" });
    await db.insert(s.businesses).values(ids.map((id,i)=>({
      id, slug:id, name:i===0?"JTR Truck Repair":"Test shop "+i, status:"DRAFT" as const, cityId:token,categoryId:token,address:"Test only",
    })));
    await db.insert(s.googleBusinessConnections).values(ids.map((businessId,i)=>({
      id:connections[i], businessId, connectedBy:token, status:"CONNECTED" as const,
      accessTokenEnc:encryptSecret("sample-token"),tokenExpiresAt:new Date(Date.now()+3600000),
      scopes:"business.manage", accountResource:"accounts/123",locationResource:"accounts/123/locations/456",
      syncStartedAt:i===9?new Date():null,
    })));
    const first = await nextGoogleSyncBatch();
    assert.equal(first.length,8);
    assert.ok(first.every(row=>ids.slice(0,9).includes(row.businessId)), "Run only in an isolated disposable database");
    const ninth = ids.slice(0,9).find(id=>!first.some(r=>r.businessId===id));
    assert.ok(ninth);
    for (const {businessId} of first) {
      await assert.rejects(syncGoogleReviews(businessId, async()=>Response.json({}, {status:403})),/approved/);
    }
    const second = await nextGoogleSyncBatch();
    assert.equal(second[0].businessId,ninth);
    assert.ok(!second.some(row=>row.businessId===ids[9]));
    let page=0;
    const replies = async (input: URL|RequestInfo) => {
      const current = new URL(input.toString()).searchParams.get("pageToken");
      assert.equal(current,page===0?null:"token"+page);
      page++;
      const id="test-"+page;
      return Response.json({
        reviews:[{reviewId:id,name:"accounts/123/locations/456/reviews/"+id,starRating:"FOUR",comment:"Test only"}],
        nextPageToken:page<6?"token"+page:undefined,totalReviewCount:6,averageRating:4,
      });
    };
    assert.equal((await syncGoogleReviews(ninth,replies)).complete,false);
    const pending=await getGoogleConnection(ninth);
    assert.ok(pending?.syncCursorEnc && !pending.syncCursorEnc.includes("token5"));
    assert.equal(pending.lastSyncedAt,null);
    assert.equal((await syncGoogleReviews(ninth,replies)).complete,true);
    assert.equal((await getGoogleConnection(ninth))?.syncCursorEnc,null);
    assert.equal((await getGoogleReviewCache(ninth))?.reviews.length,6);
    assert.equal((await db.select().from(s.reviews).where(eq(s.reviews.businessId,ninth))).length,0);
  } finally {
    await db.delete(s.googleReviewCache).where(inArray(s.googleReviewCache.connectionId,connections));
    await db.delete(s.googleBusinessConnections).where(inArray(s.googleBusinessConnections.id,connections));
    await db.delete(s.auditLogs).where(eq(s.auditLogs.userId,token));
    await db.delete(s.businesses).where(inArray(s.businesses.id,ids));
    await db.delete(s.cities).where(eq(s.cities.id,token));
    await db.delete(s.categories).where(eq(s.categories.id,token));
    await db.delete(s.users).where(eq(s.users.id,token));
    await closeDb();
    for (const name of ["GOOGLE_CLIENT_ID","GOOGLE_CLIENT_SECRET","GOOGLE_REVIEW_SYNC_ENABLED","INTEGRATION_ENCRYPTION_KEY"]) {
      if (prev[name]===undefined) delete process.env[name]; else process.env[name]=prev[name];
    }
  }
});
