"use client";
import { useState } from "react";
import { useRendererEnvironment } from "../renderer-environment";
export interface AsyncImageProps {
  query: string;
  attachment?: unknown;
  presentationRef?: ((element: HTMLElement | null) => void) | undefined;
}
/** Offline illustration. A host-mode component override can supply an image service. */
export function AsyncImage({
  query,
  attachment,
  presentationRef,
}: AsyncImageProps) {
  const { attachments } = useRendererEnvironment();
  const [failed, setFailed] = useState<string>();
  const hue = query.includes("butterfly")
    ? 310
    : query.includes("mountain")
      ? 160
      : 225;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="hsl(${hue},35%,92%)"/><circle cx="470" cy="95" r="45" fill="hsl(${hue},50%,65%)"/><path d="M0 360 180 120 340 320 450 180 640 360Z" fill="hsl(${hue},35%,45%)"/></svg>`;
  const src =
    attachment === undefined
      ? "data:image/svg+xml," + encodeURIComponent(svg)
      : typeof attachment === "string" &&
          attachments &&
          Object.hasOwn(attachments, attachment)
        ? attachments[attachment]
        : undefined;
  return (
    <div
      ref={presentationRef}
      className="aspect-video w-full overflow-hidden rounded-xl bg-muted"
    >
      {!src || failed === src ? (
        <div role="status">Image unavailable</div>
      ) : (
        <img
          src={src}
          alt={query}
          onError={() => setFailed(src)}
          loading="lazy"
          className={
            attachment === undefined
              ? "h-full w-full object-cover"
              : "h-full w-full object-contain"
          }
        />
      )}
    </div>
  );
}
