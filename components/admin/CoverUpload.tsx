"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Featured photo picker for the blog editor.
 *
 * The photo is uploaded as soon as it is chosen (POST /api/admin/media) and
 * the returned id travels with the post in a hidden `coverImageId` field, so
 * saving the post is an ordinary small form post.
 *
 * Before uploading, large photos are shrunk in the browser to at most 2400 px
 * on the long edge. That keeps uploads well under the 4 MB limit (phone
 * photos are often bigger) and lets formats the browser can open but the
 * server does not accept, such as iPhone HEIC in Safari, arrive as JPEG.
 * The server still decodes and re-encodes whatever it receives; this step is
 * for convenience, not security.
 */

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_EDGE = 2400;
const SEND_AS_IS_BYTES = 3.5 * 1024 * 1024;

type Status = { kind: "idle" } | { kind: "uploading" } | { kind: "error"; message: string };

export default function CoverUpload({
  initialId,
  initialAlt,
  idError,
  altError,
  onBusyChange,
}: {
  initialId: string | null;
  initialAlt: string;
  idError?: string;
  altError?: string;
  /** Tells the editor to hold the Save button while an upload is running. */
  onBusyChange: (busy: boolean) => void;
}) {
  const inputId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [imageId, setImageId] = useState<string | null>(initialId);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [dragging, setDragging] = useState(false);

  // Release the temporary preview URL when it is replaced or on unmount.
  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const previewSrc = localPreview ?? (imageId ? `/media/${imageId}.webp` : null);
  const uploading = status.kind === "uploading";

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setStatus({ kind: "uploading" });
    onBusyChange(true);
    try {
      const prepared = await prepare(file);
      setLocalPreview(URL.createObjectURL(prepared));

      const body = new FormData();
      body.append("file", prepared, prepared.type === "image/jpeg" ? "photo.jpg" : file.name);
      const response = await fetch("/api/admin/media", { method: "POST", body });
      const result = (await response.json().catch(() => null)) as
        | { ok: true; id: string }
        | { ok: false; error: string }
        | null;

      if (!response.ok || !result || !result.ok) {
        throw new Error(
          result && !result.ok ? result.error : "The upload failed. Please try again.",
        );
      }
      setImageId(result.id);
      setStatus({ kind: "idle" });
    } catch (error) {
      setLocalPreview(null);
      setStatus({
        kind: "error",
        message: error instanceof Error ? error.message : "The upload failed. Please try again.",
      });
    } finally {
      onBusyChange(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function remove() {
    setImageId(null);
    setLocalPreview(null);
    setStatus({ kind: "idle" });
  }

  return (
    <div className="admin-card p-6">
      <h2 className="text-sm font-bold uppercase tracking-wider text-ink-500 dark:text-ink-400">
        Featured photo
      </h2>
      <p className="field-hint mt-1">
        Shown at the top of the article, on the blog page, and when the post is shared on social
        media. JPEG, PNG or WebP. Landscape works best (about 16:9).
      </p>

      <input type="hidden" name="coverImageId" value={imageId ?? ""} />

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void handleFile(event.dataTransfer.files?.[0]);
        }}
        className={`relative mt-4 overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${
          dragging
            ? "border-brand-500 bg-brand-50 dark:bg-brand-950/40"
            : "border-ink-300 bg-ink-50/60 dark:border-ink-700 dark:bg-ink-900/40"
        }`}
      >
        {previewSrc ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of a blob: or /media URL
          <img
            src={previewSrc}
            alt=""
            className={`aspect-[16/9] w-full object-cover transition-opacity ${uploading ? "opacity-50" : ""}`}
          />
        ) : (
          <label
            htmlFor={inputId}
            className="flex aspect-[16/9] w-full cursor-pointer flex-col items-center justify-center gap-2 p-6 text-center"
          >
            <svg className="h-9 w-9 text-ink-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2.5" />
              <circle cx="8.5" cy="9.5" r="1.8" />
              <path d="m21 16-5-5-9 9" />
            </svg>
            <span className="text-sm font-semibold text-ink-700 dark:text-ink-200">
              Drop a photo here or click to choose
            </span>
            <span className="text-xs text-ink-500 dark:text-ink-400">Up to 4 MB; larger photos are shrunk for you</span>
          </label>
        )}

        {uploading ? (
          <div className="absolute inset-0 flex items-center justify-center" role="status">
            <span className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-ink-800 shadow-card dark:bg-ink-900/90 dark:text-ink-100">
              Uploading…
            </span>
          </div>
        ) : null}
      </div>

      <input
        ref={fileInput}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        className="sr-only"
        onChange={(event) => void handleFile(event.target.files?.[0])}
        disabled={uploading}
      />

      {previewSrc ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <label htmlFor={inputId} className="btn-secondary cursor-pointer px-4 py-2 text-sm">
            Replace photo
          </label>
          <button
            type="button"
            onClick={remove}
            disabled={uploading}
            className="rounded-2xl border border-ink-300 px-4 py-2 text-sm font-semibold text-ink-700 transition-colors hover:border-red-400 hover:text-red-600 disabled:opacity-50 dark:border-ink-700 dark:text-ink-200"
          >
            Remove
          </button>
        </div>
      ) : null}

      {status.kind === "error" ? (
        <p role="alert" className="error-text">
          {status.message}
        </p>
      ) : idError ? (
        <p role="alert" className="error-text">
          {idError}
        </p>
      ) : null}

      <div className="mt-5">
        <label htmlFor="coverAlt" className="field-label">
          Photo description{" "}
          {imageId ? <span className="text-red-600 dark:text-red-400">*</span> : null}
        </label>
        <input
          id="coverAlt"
          name="coverAlt"
          type="text"
          maxLength={160}
          defaultValue={initialAlt}
          aria-invalid={altError ? true : undefined}
          aria-describedby={altError ? "coverAlt-error" : "coverAlt-hint"}
          className={`field ${altError ? "field-error" : ""}`}
          placeholder="Warehouse staff checking stock on a tablet"
        />
        {altError ? (
          <p id="coverAlt-error" className="error-text">
            {altError}
          </p>
        ) : (
          <p id="coverAlt-hint" className="field-hint">
            What the photo shows, for people who cannot see it. Search engines read it too.
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Shrink and normalise a photo in the browser. Small JPEG/PNG/WebP files are
 * sent unchanged; anything larger, or in another format the browser can
 * open, is redrawn at up to 2400 px and sent as JPEG.
 */
async function prepare(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") && file.type !== "") {
    throw new Error("Please choose a photo (JPEG, PNG or WebP).");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("That file could not be opened as a photo. Try a JPEG or PNG.");
  }

  const longest = Math.max(bitmap.width, bitmap.height);
  if (ACCEPTED.includes(file.type) && longest <= MAX_EDGE && file.size <= SEND_AS_IS_BYTES) {
    bitmap.close();
    return file;
  }

  const scale = Math.min(1, MAX_EDGE / longest);
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Your browser could not prepare that photo. Try a smaller JPEG.");
  }
  // JPEG has no transparency: put transparent PNGs on white, not black.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  if (!blob) throw new Error("Your browser could not prepare that photo. Try a smaller JPEG.");
  return blob;
}
