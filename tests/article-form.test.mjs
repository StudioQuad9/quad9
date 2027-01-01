// /tests/article-form.test.mjs

import test from "node:test";
import assert from "node:assert/strict";

import blog from "../src/lib/articles/blog-definition.mjs";
import {
  articleToForm,
  formToArticle,
  hasFormChanges,
} from "../src/lib/articles/article-form.mjs";

test("ブログ記事をフォームに変換しても内容が保持される", () => {
  const original = {
    type: "article",
    content: {
      title: "制作日記",
      heading: "新しいサイトを公開しました",
      body: "# はじめに\n\n本文です。",
      bodyFormat: "markdown",
    },
    metadata: {
      image: "/pict/main.webp",
      subImages: ["/pict/detail-01.webp", "/pict/detail-02.webp"],
      genres: ["Web制作", "デザイン"],
      featured: true,
      youtubeId: "abcdefghijk",
    },
  };

  const form = blog.toForm(original);
  const saved = blog.toRecord(form, original);

  assert.deepEqual(saved.content, original.content);
  assert.deepEqual(saved.metadata, original.metadata);
  assert.equal(saved.type, original.type);
});

test("記事の編集内容が正しい項目に保存される", () => {
  const original = {
    type: "article",
    content: {
      title: "変更前",
      heading: "",
      body: "本文",
      bodyFormat: "markdown",
    },
    metadata: {
      genres: ["Web制作"],
      featured: false,
    },
  };

  const baseline = blog.toForm(original);

  const edited = {
    ...baseline,
    title: "変更後",
    heading: "キャッチコピー",
    genres: "Web制作\nデザイン",
    featured: true,
  };

  assert.equal(hasFormChanges(edited, baseline), true);

  const record = blog.toRecord(edited, original);

  assert.equal(record.content.title, "変更後");
  assert.equal(record.content.heading, "キャッチコピー");
  assert.deepEqual(record.metadata.genres, ["Web制作", "デザイン"]);
  assert.equal(record.metadata.featured, true);

  assert.equal("title" in record.metadata, false);
  assert.equal("featured" in record.content, false);
  assert.equal(original.content.title, "変更前");
});

test("別の記事形式でも共通フォームを利用できる", () => {
  const readMetadata = (metadata = {}) => ({
    venue: metadata.venue ?? "",
    eventDate: metadata.eventDate ?? "",
  });

  const writeMetadata = (form) => ({
    venue: form.venue.trim(),
    eventDate: form.eventDate,
  });

  const blank = articleToForm(null, readMetadata);

  const form = {
    ...blank,
    title: "学会のお知らせ",
    body: "開催案内",
    venue: " 大阪 ",
    eventDate: "2027-04-01",
  };

  const record = formToArticle(form, null, writeMetadata, "notice");

  assert.equal(record.type, "notice");

  assert.deepEqual(record.metadata, {
    venue: "大阪",
    eventDate: "2027-04-01",
  });
});

test("空の下書き・入力検証・プレビュー", () => {
  const blank = blog.createEmptyForm();
  const other = blog.createEmptyForm();

  assert.notEqual(blank, other);

  const record = blog.toRecord(blank, null);

  assert.equal(record.type, "article");
  assert.equal(record.content.title, "");
  assert.equal(record.content.bodyFormat, "markdown");

  assert.throws(() => {
    blog.toRecord({ ...blank, youtubeId: "wrong" }, null);
  });

  const preview = blog.toPreview(
    {
      ...blank,
      title: "制作日記",
      heading: "キャッチコピー",
      body: "本文",
    },
    null,
  );

  assert.equal(preview.title, "制作日記");
  assert.equal(preview.catchCopy, "キャッチコピー");
  assert.equal(preview.body, "本文");

  assert.equal(
    hasFormChanges(blank, Object.fromEntries(Object.entries(blank).reverse())),
    false,
  );
});
