import "server-only";
import { randomBytes } from "node:crypto";
import type { OutputInfo } from "sharp";
import { audit, execute, now, queryOne, secondsAgo } from "@/lib/db";
import { mediaUrl, SHARE_IMAGE_MAX_WIDTH } from "@/lib/media-url";

/**
 * Uploaded images (blog featured photos).
 *
 * An upload is never stored as received. It is decoded by sharp and re-encoded
 * from the pixels to a fresh WebP, which:
 *
 *  - proves it is a real JPEG, PNG or WebP (anything else fails to decode);
 *  - throws away everything but the pixels: EXIF, GPS location, camera
 *    serials, ICC tricks, and any script or archive appended to the file;
 *  - turns the photo the right way up (EXIF orientation) before discarding it;
 *  - caps the size, so a 12-megapixel phone photo becomes a sensible web image.
 *
 * Images are kept in the database rather than on disk because serverless
 * functions have no persistent disk. They are served by app/media/[file],
 * with long-lived caching, and the public pages request resized copies of
 * them through next/image.
 *
 * sharp (a native image library) is loaded only when an image is actually
 * processed, so the many pages that merely look up a photo's id or size do
 * not pay for loading it.
 */

async function loadSharp() {
  return (await import("sharp")).default;
}

/** Largest upload accepted, before processing. Vercel rejects bodies over 4.5 MB. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Longest edge of the stored image. Big enough for a full-width retina hero. */
const MAX_EDGE = 2400;

/**
 * Refuse images with more pixels than this before decoding them. Guards
 * against "decompression bombs": tiny files that expand to gigabytes.
 */
const MAX_INPUT_PIXELS = 40_000_000;

/** Accepted on upload. SVG is deliberately absent: it can carry script. */
const ACCEPTED_FORMATS = new Set(["jpeg", "png", "webp"]);

const ID_PATTERN = /^[A-Za-z0-9_-]{22}$/;

export type StoredImage = { id: string; width: number; height: number; url: string };

export type UploadResult =
  | { ok: true; image: StoredImage }
  | { ok: false; status: 400 | 413 | 415; message: string };


export function isMediaId(value: unknown): value is string {
  return typeof value === "string" && ID_PATTERN.test(value);
}

/** Validate, clean and store an uploaded image. */
export async function storeUpload(
  bytes: Buffer,
  actor: { userId: number; username: string },
): Promise<UploadResult> {
  if (bytes.length === 0) return { ok: false, status: 400, message: "The file is empty." };
  if (bytes.length > MAX_UPLOAD_BYTES) {
    return { ok: false, status: 413, message: "That photo is over 4 MB. Please choose a smaller one." };
  }

  // Check the real format from the file's contents, not its name or the
  // browser's claimed type, both of which the uploader controls.
  const sharp = await loadSharp();
  let format: string | undefined;
  try {
    const meta = await sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS }).metadata();
    format = meta.format;
  } catch {
    return { ok: false, status: 415, message: "That file is not an image we can read. Use a JPEG, PNG or WebP photo." };
  }
  if (!format || !ACCEPTED_FORMATS.has(format)) {
    return { ok: false, status: 415, message: "Please upload a JPEG, PNG or WebP photo." };
  }

  let output: { data: Buffer; info: OutputInfo };
  try {
    output = await sharp(bytes, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
      // An animated WebP is reduced to its first frame.
      animated: false,
    })
      .rotate() // apply EXIF orientation, then the EXIF itself is dropped
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    return { ok: false, status: 415, message: "That image could not be processed. Try exporting it again as a JPEG." };
  }

  const id = randomBytes(16).toString("base64url"); // 22 characters
  const { width, height } = output.info;

  await execute(
    `INSERT INTO media (id, mime, width, height, byte_size, data, created_at, created_by)
     VALUES ($1, 'image/webp', $2, $3, $4, $5, $6, $7)`,
    [id, width, height, output.data.length, output.data, now(), actor.userId],
  );
  await audit({
    actor: actor.username,
    action: "media.uploaded",
    target: `media:${id}`,
    detail: `${format} ${bytes.length}B -> webp ${width}x${height} ${output.data.length}B`,
  });

  return { ok: true, image: { id, width, height, url: mediaUrl(id) } };
}

/** Fetch an image's bytes for serving. */
export async function readMedia(id: string): Promise<{ data: Buffer; byteSize: number } | null> {
  if (!isMediaId(id)) return null;
  const row = await queryOne<{ data: Buffer; byte_size: number }>(
    `SELECT data, byte_size FROM media WHERE id = $1`,
    [id],
  );
  return row ? { data: row.data, byteSize: row.byte_size } : null;
}

/**
 * A JPEG copy of a stored image for link previews, at most
 * SHARE_IMAGE_MAX_WIDTH wide. Made on request; the CDN caches it.
 */
export async function shareJpeg(webp: Buffer): Promise<Buffer> {
  const sharp = await loadSharp();
  return sharp(webp)
    .resize({ width: SHARE_IMAGE_MAX_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
}

/** Dimensions of a stored image, or null if it does not exist. */
export async function mediaInfo(id: string): Promise<{ width: number; height: number } | null> {
  if (!isMediaId(id)) return null;
  const row = await queryOne<{ width: number; height: number }>(
    `SELECT width, height FROM media WHERE id = $1`,
    [id],
  );
  return row ?? null;
}

/**
 * Delete uploads no post uses, once they are a day old. An image becomes
 * unused when the editor uploads one and then abandons the post, or replaces
 * or removes a post's photo. The day's grace keeps an upload alive while its
 * post is still being written.
 */
export async function pruneUnusedMedia(): Promise<void> {
  try {
    await execute(
      `DELETE FROM media m
        WHERE m.created_at < $1
          AND NOT EXISTS (SELECT 1 FROM posts p WHERE p.cover_image_id = m.id)`,
      [secondsAgo(60 * 60 * 24)],
    );
  } catch {
    // Housekeeping is best-effort.
  }
}
