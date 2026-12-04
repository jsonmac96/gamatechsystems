/**
 * URLs for uploaded images. Kept apart from lib/media.ts (which loads the
 * sharp image library) so pages can build image URLs without importing it.
 */

/** The stored WebP, for pages (resized further by next/image). */
export function mediaUrl(id: string): string {
  return `/media/${id}.webp`;
}

/** Longest edge of the JPEG copy made for link previews. */
export const SHARE_IMAGE_MAX_WIDTH = 1600;

/**
 * A JPEG copy for link previews and structured data. Every social network
 * and search engine reads JPEG; WebP support in link previews is uneven.
 */
export function shareImageUrl(id: string): string {
  return `/media/${id}.jpg`;
}

/** Dimensions of the share copy, which is capped at SHARE_IMAGE_MAX_WIDTH wide. */
export function shareImageSize(width: number, height: number): { width: number; height: number } {
  if (width <= SHARE_IMAGE_MAX_WIDTH) return { width, height };
  return {
    width: SHARE_IMAGE_MAX_WIDTH,
    height: Math.round((height * SHARE_IMAGE_MAX_WIDTH) / width),
  };
}
