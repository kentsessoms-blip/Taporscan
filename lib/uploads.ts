import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { db } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { newId } from "@/lib/ids";
import { MAX_UPLOAD_MB } from "@/lib/constants";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export function uploadDir() {
  return path.resolve(process.env.UPLOAD_DIR ?? "./data/uploads");
}

export async function ensureUploadDir() {
  await mkdir(uploadDir(), { recursive: true });
}

export async function saveImage(
  file: File,
  options: { userId?: string; businessId?: string; alt?: string } = {},
) {
  if (!ALLOWED.has(file.type)) {
    throw new Error("Upload a JPG, PNG, WebP, or AVIF image.");
  }
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    throw new Error(`Images must be smaller than ${MAX_UPLOAD_MB} MB.`);
  }
  const input = Buffer.from(await file.arrayBuffer());
  const output = await sharp(input)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  await ensureUploadDir();
  const key = `${newId()}.webp`;
  await writeFile(path.join(uploadDir(), key), output.data);

  const [record] = await db
    .insert(media)
    .values({
      userId: options.userId,
      businessId: options.businessId,
      key,
      url: `/api/media/${key}`,
      mime: "image/webp",
      size: output.data.length,
      width: output.info.width,
      height: output.info.height,
      alt: options.alt?.slice(0, 200),
    })
    .$returningId();

  return {
    id: record?.id ?? key,
    key,
    url: `/api/media/${key}`,
    mime: "image/webp",
    size: output.data.length,
    width: output.info.width,
    height: output.info.height,
  };
}

export function safeMediaKey(key: string) {
  if (!/^[a-zA-Z0-9_-]+\.(webp|jpg|jpeg|png|avif)$/i.test(key)) {
    throw new Error("Invalid media key");
  }
  const full = path.resolve(uploadDir(), key);
  if (!full.startsWith(uploadDir() + path.sep)) throw new Error("Invalid media path");
  return full;
}

export async function readMedia(key: string) {
  return readFile(safeMediaKey(key));
}

export function mediaType(key: string) {
  const extension = key.split(".").pop()?.toLowerCase();
  if (extension === "png") return "image/png";
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "avif") return "image/avif";
  return "image/webp";
}
