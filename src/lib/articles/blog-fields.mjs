// @/lib/articles/blog-fields.mjs

import { parseImageReference } from "../uploads/image-file.mjs";

export function metadataToFields(metadata = {}) {
  return {
    image: metadata.image ?? "",
    subImages: (metadata.subImages ?? []).join("\n"),
    genres: (metadata.genres ?? []).join("\n"),
    featured: metadata.featured ?? false,
    youtubeId: metadata.youtubeId ?? "",
  };
}

function lines(value) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function imageLocation(value) {
  const location = value.trim();

  if (!location) return location;

  if (parseImageReference(location)) return location;

  if (
    location.startsWith("/") &&
    !location.startsWith("//") &&
    !location.includes("\\")
  ) {
    return location;
  }

  try {
    const url = new URL(location);
    if (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    ) {
      return location;
    }
  } catch {
    // 対応していない画像の場所は、下のエラーで案内する。
  }

  throw new Error(
    "画像は /pict/example.avif のようなパス、または http(s) のURLで入力してください。",
  );
}

export function fieldsToMetadata(fields, existing = {}) {
  const youtubeId = fields.youtubeId.trim();

  if (youtubeId && !/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) {
    throw new Error(
      "YouTubeはURL全体ではなく、11文字の動画IDを入力してください。",
    );
  }

  return {
    ...existing,
    image: imageLocation(fields.image),
    subImages: lines(fields.subImages).map(imageLocation),
    genres: lines(fields.genres),
    featured: Boolean(fields.featured),
    youtubeId,
  };
}
