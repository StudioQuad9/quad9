// /tests/workspace.test.mjs

import { JSDOM } from "jsdom";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const root = fileURLToPath(new URL("../", import.meta.url));
const temporary = await mkdtemp(join(tmpdir(), "article-workspace-test-"));
const output = join(temporary, "workspace.mjs");
const requireRoot = createRequire(root + "/package.json");

await build({
  entryPoints: [root + "/src/app/admin/DraftWorkspace.jsx"],
  outfile: output,
  bundle: true,
  platform: "node",
  format: "esm",
  jsx: "automatic",
  plugins: [
    {
      name: "test-environment",
      setup(b) {
        b.onResolve({ filter: /^react(?:\/.*)?$/ }, (args) => ({
          path: requireRoot.resolve(args.path),
          external: true,
        }));
        b.onResolve({ filter: /^react-dom(?:\/.*)?$/ }, (args) => ({
          path: requireRoot.resolve(args.path),
          external: true,
        }));
        b.onResolve({ filter: /^@\/lib\/supabase\/browser$/ }, () => ({
          path: "supabase",
          namespace: "test",
        }));
        b.onLoad({ filter: /.*/, namespace: "test" }, () => ({
          contents:
            "export const getBrowserSupabase = () => globalThis.mockSupabase;",
          loader: "js",
        }));
        b.onResolve({ filter: /^@\// }, (args) => ({
          path:
            root +
            "/src/" +
            args.path.slice(2) +
            (args.path.endsWith(".mjs")
              ? ""
              : args.path.includes("Modal")
                ? "/index.jsx"
                : ".js"),
        }));
        b.onLoad({ filter: /\.scss$/ }, () => ({
          contents:
            "export default new Proxy({}, {get:(_target,key)=>String(key)});",
          loader: "js",
        }));
        b.onResolve({ filter: /^lucide-react$/ }, () => ({
          path: requireRoot.resolve("lucide-react"),
          external: true,
        }));
      },
    },
  ],
});
const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/",
});
Object.defineProperty(globalThis, "navigator", {
  value: dom.window.navigator,
  configurable: true,
});
for (const name of [
  "window",
  "document",
  "HTMLElement",
  "HTMLInputElement",
  "HTMLTextAreaElement",
  "Event",
  "MouseEvent",
  "MutationObserver",
]) {
  globalThis[name] = dom.window[name];
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Use the same React installation for the component and the test library.
const React = await import("react");
const { render, screen, waitFor, fireEvent, cleanup } =
  await import("@testing-library/react");
const { default: Workspace } = await import(pathToFileURL(output));
const { default: definition } = await import(
  root + "/src/lib/articles/blog-definition.mjs"
);
const existing = {
  id: "existing",
  owner_id: "owner",
  slug: "existing",
  type: "article",
  revision: 1,
  updated_at: new Date().toISOString(),
  content: {
    title: "既存記事",
    heading: "既存見出し",
    body: "既存本文",
    bodyFormat: "markdown",
  },
  metadata: { genres: ["Web制作"], featured: false },
};
let rows = [structuredClone(existing)],
  writes = 0,
  failNext = false,
  pendingResolve;
const publications = new Map();
let holdNext = false;
function query() {
  let filters = [],
    payload = null,
    mode = "read";
  const q = {
    select() {
      return q;
    },
    eq(key, val) {
      filters.push([key, val]);
      return q;
    },
    order() {
      return q;
    },
    range() {
      return Promise.resolve({
        data: rows.map((x) => structuredClone(x)),
        count: rows.length,
        error: null,
      });
    },
    update(value) {
      mode = "update";
      payload = value;
      return q;
    },
    insert(value) {
      mode = "insert";
      payload = value;
      return q;
    },
    maybeSingle() {
      const id = filters.find(([key]) => key === "article_id")?.[1];
      return Promise.resolve({
        data: publications.get(id) ?? null,
        error: null,
      });
    },
    async single() {
      writes++;
      if (holdNext) {
        holdNext = false;
        await new Promise((resolve) => (pendingResolve = resolve));
      }
      if (failNext) {
        failNext = false;
        return { data: null, error: { code: "network" } };
      }
      let data;
      if (mode === "insert") {
        data = {
          ...payload,
          id: "created",
          owner_id: "owner",
          revision: 1,
          updated_at: new Date().toISOString(),
        };
        rows.push(data);
      } else {
        const row = rows.find((row) =>
          filters.every(([key, value]) => row[key] === value),
        );
        if (!row) return { data: null, error: { code: "PGRST116" } };
        Object.assign(row, payload, {
          revision: row.revision + 1,
          updated_at: new Date().toISOString(),
        });
        data = row;
      }
      return { data: structuredClone(data), error: null };
    },
  };
  return q;
}
globalThis.mockSupabase = {
  from: () => query(),
  rpc: async (action, args) => {
    const row = rows.find((item) => item.id === args.p_article_id);
    if (action === "publish_article")
      publications.set(row.id, {
        article_id: row.id,
        source_revision: row.revision,
        published_at: row.updated_at,
        updated_at: row.updated_at,
        content: structuredClone(row.content),
      });
    else publications.delete(row.id);
    return { error: null };
  },
};
let dirty = false,
  saving = false;
const editor = {
  definition,
  ExtraFields: ({ values, onChange, disabled }) =>
    React.createElement("input", {
      "aria-label": "カテゴリー",
      value: values.genres,
      onChange: (e) => onChange({ genres: e.target.value }),
      disabled,
    }),
  MediaFields: null,
  Detail: ({ article }) =>
    React.createElement(
      "div",
      { "data-testid": "preview" },
      article.title + " / " + article.genres.join("・"),
    ),
};
let discard = false;
window.confirm = () => discard;
render(
  React.createElement(Workspace, {
    userId: "owner",
    editor,
    onUnsavedChange: (value) => {
      dirty = value;
    },
    onSavingChange: (value) => (saving = value),
  }),
);
await screen.findByRole("button", { name: /既存記事/ });
const title = screen.getByLabelText("タイトル"),
  body = screen.getByLabelText("本文（Markdown）");
fireEvent.change(title, { target: { value: "新しい原稿", name: "title" } });
fireEvent.change(body, { target: { value: "新しい本文", name: "body" } });
fireEvent.change(screen.getByLabelText("カテゴリー"), { target: { value: "デザイン" } });
await waitFor(() => assert.equal(dirty, true));
fireEvent.click(screen.getByRole("button", { name: "新しい下書き" }));
assert.equal(title.value, "新しい原稿");
fireEvent.click(screen.getByRole("button", { name: "記事をプレビュー" }));
assert.equal(screen.getByTestId("preview").textContent, "新しい原稿 / デザイン");
fireEvent.click(screen.getByRole("button", { name: "ダイアログを閉じる" }));
holdNext = true;
fireEvent.submit(title.closest("form"));
await waitFor(() => assert.equal(saving, true));
assert.equal(
  screen.getByRole("button", { name: "新しい下書き" }).disabled,
  true,
);
fireEvent.submit(title.closest("form"));
assert.equal(writes, 1);
pendingResolve();
await waitFor(() => assert.equal(dirty, false));
await waitFor(() => assert.equal(saving, false));
assert.equal(rows.find((x) => x.id === "created").content.title, "新しい原稿");
assert.deepEqual(rows.find((x) => x.id === "created").metadata.genres, ["デザイン"]);
assert.equal("score" in rows.find((x) => x.id === "created").content, false);
discard = true;
await waitFor(() =>
  assert.equal(
    screen.getByRole("button", { name: "公開する" }).disabled,
    false,
  ),
);
fireEvent.click(screen.getByRole("button", { name: "公開する" }));
await screen.findByText("公開しました。");
assert.equal(publications.get("created").source_revision, 1);
fireEvent.click(screen.getByRole("button", { name: "非公開にする" }));
await screen.findByText("非公開にしました。編集中の原稿は残っています。");
assert.equal(publications.has("created"), false);
assert.equal(
  rows.some((row) => row.id === "created"),
  true,
);
discard = false;
await waitFor(() =>
  assert.equal(
    screen.getByRole("button", { name: /既存記事/ }).disabled,
    false,
  ),
);
fireEvent.click(screen.getByRole("button", { name: /既存記事/ }));
assert.equal(title.value, "既存記事");
assert.equal(screen.getByLabelText("カテゴリー").value, "Web制作");
assert.equal(dirty, false);
fireEvent.change(title, { target: { value: "編集後", name: "title" } });
failNext = true;
fireEvent.submit(title.closest("form"));
await screen.findByRole("alert");
assert.equal(title.value, "編集後");
assert.equal(dirty, true);
fireEvent.submit(title.closest("form"));
await waitFor(() => assert.equal(dirty, false));
assert.equal(rows.find((x) => x.id === "existing").revision, 2);
fireEvent.change(title, { target: { value: "捨てる変更", name: "title" } });
discard = true;
fireEvent.click(screen.getByRole("button", { name: "新しい下書き" }));
assert.equal(title.value, "");
assert.equal(screen.getByLabelText("カテゴリー").value, "");
await waitFor(() => assert.equal(dirty, false));
cleanup();
assert.equal(dirty, false);
assert.equal(saving, false);
console.log(
  "PASS: publish/unpublish and title/project input, dirty propagation, cancel/discard, preview, create, duplicate-save lock, save failure retention, edit/update, new draft reset, cleanup",
);

await rm(temporary, { recursive: true, force: true });
dom.window.close();
