export interface DilControlChange {
  name: string;
  value: string | number | boolean;
}

export interface DilBindings {
  /** Host-provided PNG or JPEG data URLs keyed by AsyncImage attachment. */
  attachments?: Readonly<Record<string, string>> | undefined;
  /** A draft value from an untrusted document. Validate before using it. */
  onControlChange?: ((change: DilControlChange) => void) | undefined;
}

const key = /^[a-zA-Z0-9_-]{1,64}$/;

export function readChange(detail: unknown): DilControlChange | undefined {
  if (
    !detail ||
    typeof detail !== "object" ||
    !("name" in detail) ||
    !("value" in detail)
  )
    return;
  const { name, value } = detail;
  if (typeof name !== "string" || !key.test(name)) return;
  if (
    typeof value === "boolean" ||
    (typeof value === "number" && Number.isFinite(value)) ||
    (typeof value === "string" && value.length <= 65536)
  )
    return { name, value };
}

export function readAttachments(input: unknown): Record<string, string> {
  const images: Record<string, string> = Object.create(null);
  if (!input || typeof input !== "object" || Array.isArray(input))
    return images;
  let remaining = 8_000_000;
  let count = 0;
  for (const name in input) {
    if (++count > 16) break;
    if (!Object.hasOwn(input, name) || !key.test(name)) continue;
    const value: unknown = (input as Record<string, unknown>)[name];
    if (
      typeof value !== "string" ||
      value.length > Math.min(remaining, 1_400_000) ||
      !/^data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)
    )
      continue;
    images[name] = value;
    remaining -= value.length;
  }
  return images;
}
