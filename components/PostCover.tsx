import Image from "next/image";
import { mediaUrl } from "@/lib/media-url";

/**
 * A blog post's featured photo in a fixed 16:9 frame.
 *
 * next/image serves each visitor a copy resized for their screen, in AVIF or
 * WebP, and the fixed frame reserves the space before it loads, so the page
 * does not jump.
 */
export default function PostCover({
  id,
  alt,
  sizes,
  priority = false,
  className = "",
}: {
  id: string;
  alt: string;
  /** How wide the frame is at each breakpoint, so the right size is fetched. */
  sizes: string;
  /** Load immediately: only for the photo at the top of an article. */
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative aspect-[16/9] overflow-hidden bg-ink-100 dark:bg-ink-900 ${className}`}>
      <Image
        src={mediaUrl(id)}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}
