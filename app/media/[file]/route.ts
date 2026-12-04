import { readMedia, shareJpeg } from "@/lib/media";

/**
 * Serves uploaded images: /media/<id>.webp, and /media/<id>.jpg — a JPEG
 * copy made on request for link previews (see lib/media-url.ts).
 *
 * Every stored image is a WebP that lib/media.ts produced itself, so the
 * content type is fixed rather than taken from anything an uploader said.
 * The id is random and an image is never changed after upload (a new photo
 * gets a new id), so responses can be cached for a year.
 *
 * `sandbox` in the CSP means that even if this response were somehow opened
 * as a document, it could run no script and reach nothing.
 */
export const dynamic = "force-dynamic";

const FILE_PATTERN = /^([A-Za-z0-9_-]{22})\.(webp|jpg)$/;

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const match = FILE_PATTERN.exec(file);
  const image = match?.[1] ? await readMedia(match[1]) : null;

  if (!image) {
    return new Response("Not found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const asJpeg = match?.[2] === "jpg";
  const body = asJpeg ? await shareJpeg(image.data) : image.data;

  return new Response(new Uint8Array(body), {
    status: 200,
    headers: {
      "Content-Type": asJpeg ? "image/jpeg" : "image/webp",
      "Content-Length": String(body.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": `inline; filename="image.${asJpeg ? "jpg" : "webp"}"`,
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
