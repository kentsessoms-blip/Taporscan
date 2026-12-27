import { NextResponse } from "next/server";
import { and, asc, desc, eq, gte, lte, like, or, isNotNull, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { businesses as b, cities as c, categories as k } from "@/lib/db/schema";
export const dynamic = "force-dynamic";
const input = z.object({south:z.number().min(-85.1).max(85.1),north:z.number().min(-85.1).max(85.1),west:z.number().min(-180).max(180),east:z.number().min(-180).max(180),q:z.string().max(150).optional(),category:z.string().max(190).optional(),minRating:z.number().min(0).max(5).optional(),verified:z.boolean().optional(),sort:z.enum(["relevance","rating","reviews","newest"]).optional()}).refine(x=>x.south<x.north&&x.west!==x.east);
export async function POST(request: Request) {
 const parsed=input.safeParse(await request.json().catch(()=>null));
 if(!parsed.success)return NextResponse.json({error:"Invalid map area"},{status:400});
 const v=parsed.data;
 const lon=v.west<v.east?and(gte(b.lng,String(v.west)),lte(b.lng,String(v.east))):or(gte(b.lng,String(v.west)),lte(b.lng,String(v.east)));
 const where:SQL[]=[eq(b.status,"ACTIVE"),eq(c.status,"ACTIVE"),eq(b.isDemo,false),isNotNull(b.lat),isNotNull(b.lng),gte(b.lat,String(v.south)),lte(b.lat,String(v.north)),lon!,sql`NOT (${b.lat}=0 AND ${b.lng}=0)`];
 if(v.q?.trim()){const term="%"+v.q.trim()+"%";where.push(or(like(b.name,term),like(b.description,term),like(b.tagline,term),like(k.name,term))!);}
 if(v.category)where.push(eq(k.slug,v.category));if(v.minRating)where.push(gte(b.ratingAvg,String(v.minRating)));if(v.verified)where.push(eq(b.verified,true));
 const fields={id:b.id,slug:b.slug,name:b.name,address:b.address,phone:b.phone,photo:b.coverUrl,logo:b.logoUrl,lat:b.lat,lng:b.lng,rating:b.ratingAvg,reviews:b.reviewCount,tapScore:b.tapScore,featured:b.featured,verified:b.verified,services:b.services,bookingUrl:b.bookingUrl,category:k.name,city:c.name};
 const order=v.sort==="newest"?[desc(b.createdAt)]:v.sort==="reviews"?[desc(b.reviewCount),desc(b.ratingAvg)]:v.sort==="rating"?[desc(b.ratingAvg),desc(b.reviewCount)]:[desc(b.tapScore),desc(b.ratingAvg)];
 try{const [rows,count]=await Promise.all([db.select(fields).from(b).innerJoin(c,eq(b.cityId,c.id)).innerJoin(k,eq(b.categoryId,k.id)).where(and(...where)).orderBy(...order,asc(b.id)).limit(200),db.select({count:sql<number>`count(*)`}).from(b).innerJoin(c,eq(b.cityId,c.id)).innerJoin(k,eq(b.categoryId,k.id)).where(and(...where))]);return NextResponse.json({rows:rows.map(r=>({...r,lat:Number(r.lat),lng:Number(r.lng),rating:Number(r.rating)})),total:Number(count[0]?.count??0)},{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({error:"Map search unavailable. Please retry."},{status:503});}
}