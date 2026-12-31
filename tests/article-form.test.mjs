import test from "node:test";
import assert from "node:assert/strict";
import drama from "../src/features/drama/definition.mjs";
import { articleToForm, formToArticle, hasFormChanges } from "../src/lib/articles/article-form.mjs";
import { readFile } from "node:fs/promises";

test("all existing dramas survive DB -> unified form -> DB conversion", async () => {
  const source = await readFile(new URL("../src/data/dramas.js", import.meta.url), "utf8");
  const { dramas } = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
  const { dramaToManuscript } = await import("../src/features/drama/adapter.mjs");
  for (const item of dramas) {
    const original = dramaToManuscript(item);
    const saved = drama.toRecord(drama.toForm(original), original);
    assert.deepEqual(saved.content, original.content);
    assert.deepEqual(saved.metadata, original.metadata);
    assert.equal(saved.type, original.type);
  }
});

test("title and project-field edits share a form but serialize to the right columns", () => {
  const original = {
    type: "drama-review",
    content: { title: "Before", heading: "", body: "Body", bodyFormat: "markdown" },
    metadata: { originalPublishedAt: "2026-01-01", score: 8, genres: ["Crime"] },
  };
  const baseline = drama.toForm(original);
  const before = structuredClone(original);
  const edited = { ...baseline, title: "After", score: "10", genres: "Crime\nMystery" };
  assert.equal(hasFormChanges(edited, baseline), true);
  const record = drama.toRecord(edited, original);
  assert.equal(record.content.title, "After");
  assert.equal(record.metadata.score, 10);
  assert.deepEqual(record.metadata.genres, ["Crime", "Mystery"]);
  assert.equal(record.metadata.originalPublishedAt, "2026-01-01");
  assert.equal("score" in record.content, false);
  assert.equal("title" in record.metadata, false);
  assert.deepEqual(original, before);
  assert.equal(hasFormChanges(drama.toForm(record), drama.toForm(record)), false);
  assert.equal(hasFormChanges({ ...baseline, title: "x" }, baseline), true);
  assert.equal(hasFormChanges({ ...baseline, title: original.content.title }, baseline), false);
});

test("a separate notice project can use the same form conversion without drama fields", () => {
  const readMetadata = (metadata = {}) => ({ venue: metadata.venue ?? "", eventDate: metadata.eventDate ?? "" });
  const writeMetadata = (form) => ({ venue: form.venue.trim(), eventDate: form.eventDate });
  const blank = articleToForm(null, readMetadata);
  const form = { ...blank, title: "学会のお知らせ", body: "開催案内", venue: " 大阪 ", eventDate: "2027-04-01" };
  const record = formToArticle(form, null, writeMetadata, "notice");
  assert.equal(record.type, "notice");
  assert.deepEqual(record.metadata, { venue: "大阪", eventDate: "2027-04-01" });
  assert.equal("score" in articleToForm(record, readMetadata), false);
  assert.equal(articleToForm(record, readMetadata).title, "学会のお知らせ");
});

test("empty drafts, validation, and preview use the same project definition", () => {
  const blank = drama.createEmptyForm();
  const other = drama.createEmptyForm();
  assert.notEqual(blank, other);
  const record = drama.toRecord(blank, null);
  assert.equal(record.content.title, "");
  assert.equal(record.metadata.score, null);
  assert.throws(() => drama.toRecord({ ...blank, score: "11" }, null));
  assert.throws(() => drama.toRecord({ ...blank, youtubeId: "wrong" }, null));
  const preview = drama.toPreview({ ...blank, title: "作品", body: "本文", score: "9" }, null);
  assert.equal(preview.title, "作品");
  assert.equal(preview.review, "本文");
  assert.equal(preview.score, 9);
  assert.equal(hasFormChanges(blank, Object.fromEntries(Object.entries(blank).reverse())), false);
});
