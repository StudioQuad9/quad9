// @/lib/articles/blog-publication.mjs

import { parseImageReference } from "../uploads/image-file.mjs";

function imageForPublicPage(value) {
  if (typeof value !== "string") return "";

  const stored = parseImageReference(value);

  if (stored) {
    const path = stored.path
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    return `/api/article-images/${path}`;
  }

  if (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  ) {
    return value;
  }

  try {
    const url = new URL(value);

    if (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    ) {
      return value;
    }
  } catch {
    // 対応していない画像 URL は使用しない。
  }

  return "";
};

function strings(value) {
  return Array.isArray(value)
    ? value.filter((item) => typeof item === "string")
    : [];
}

export function publicationToArticle(record) {
  const metadata = record.metadata ?? {};
  const content = record.content;

  return {
    id: record.slug,
    publishedAt: record.published_at,

    title: content.title,
    catchCopy: content.heading,
    body: content.body,

    image: imageForPublicPage(metadata.image) || "/pict/image-pending.svg",

    subImages: strings(metadata.subImages)
      .map(imageForPublicPage)
      .filter(Boolean),

    genres: strings(metadata.genres),
    featured: metadata.featured === true,
    youtubeId: metadata.youtubeId ?? "",
  };
}
