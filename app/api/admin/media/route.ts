import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { env } from "@/lib/env";
import { MAX_UPLOAD_BYTES, storeUpload } from "@/lib/media";
import { consumeRateLimit, formatCooldown } from "@/lib/rate-limit";

/**
 * Image upload for the blog editor — admin only.
 *
 * The editor uploads a photo as soon as it is chosen, gets back an id, and
 * saves that id with the post. Checks, in order:
 *
 *  1. Origin. A browser always sends Origin on a POST from script, so one
 *     that is missing or foreign is refused outright (on top of the
 *     SameSite=Strict session cookie).
 *  2. A signed-in admin who has replaced any temporary password.
 *  3. Size, before the body is read where the client declares it, and again
 *     after.
 *  4. A per-admin rate limit.
 *  5. The image itself is decoded and re-encoded in lib/media.ts; nothing is
 *     stored as uploaded.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const UPLOADS_PER_HOUR = 60;

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || !env.allowedOrigins.includes(origin)) {
    return reply(403, "Request rejected: it did not come from this site.");
  }

  const session = await getSession();
  if (!session || session.mustChangePassword) {
    return reply(401, "Your session has ended. Please sign in again.");
  }

  const declared = Number(request.headers.get("content-length") ?? "0");
  // Multipart framing adds a little to the file itself.
  if (declared > MAX_UPLOAD_BYTES + 64 * 1024) {
    return reply(413, "That photo is over 4 MB. Please choose a smaller one.");
  }

  const limit = await consumeRateLimit(`media:${session.userId}`, UPLOADS_PER_HOUR, 3600);
  if (!limit.allowed) {
    return reply(429, `Too many uploads. Try again in ${formatCooldown(limit.retryAfterSeconds)}.`);
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return reply(400, "The upload was incomplete. Please try again.");
  }
  if (!(file instanceof File)) return reply(400, "No photo was received.");
  if (file.size > MAX_UPLOAD_BYTES) {
    return reply(413, "That photo is over 4 MB. Please choose a smaller one.");
  }

  const result = await storeUpload(Buffer.from(await file.arrayBuffer()), {
    userId: session.userId,
    username: session.username,
  });
  if (!result.ok) return reply(result.status, result.message);

  return NextResponse.json({ ok: true, ...result.image }, { status: 201 });
}

function reply(status: number, message: string) {
  return NextResponse.json({ ok: false, error: message }, { status });
}
