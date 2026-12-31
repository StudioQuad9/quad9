// @/app/admin/DraftWorkspace.jsx

"use client";

import { useState, useEffect, useRef } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import styles from "./admin.module.scss";
import ArticlePreview from "./ArticlePreview";
import PublicationControls from "./PublicationControls";
import { hasFormChanges } from "@/lib/articles/article-form.mjs";

const fields = "id,slug,type,content,metadata,revision,updated_at";
const formatDate = (value) => {
  return new Intl.
    DateTimeFormat("ja-JP", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Asia/Tokyo",
    }).format(new Date(value));
}

export default function DraftWorkspace({
  userId,
  editor,
  onUnsavedChange,
  onSavingChange 
}) {
  const { definition, ExtraFields, MediaFields, Detail } = editor;

  const [articles, setArticles] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [selectedArticle, setSelectedArticle] = useState(null);
  // 原稿全体の入力内容を一つのオブジェクトにまとめ、保存済みの内容を比較用の別のオブジェクトに保持する。
  const [form, setForm] = useState(() => definition.createEmptyForm());
  const [savedForm, setSavedForm] = useState(() => definition.createEmptyForm());
  const [mainUploading, setMainUploading] = useState(false);
  const [extraUploading, setExtraUploading] = useState(false);
  const uploadBusy = mainUploading || extraUploading;
  const [publishing, setPublishing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const isSavingRef = useRef(false);
  const active = useRef(true);
  const hasUnsavedChanges = hasFormChanges(form, savedForm);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  useEffect(() => {
    onUnsavedChange(hasUnsavedChanges);
    return () => onUnsavedChange(false);
  }, [hasUnsavedChanges, onUnsavedChange]);

  useEffect(() => {
    onSavingChange(isSaving || uploadBusy || publishing);
    return () => onSavingChange(false);
  }, [isSaving, uploadBusy, publishing, onSavingChange]);

  useEffect(() => {
    if (!hasUnsavedChanges && !isSaving && !uploadBusy && !publishing) return;
    function warn(event) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsavedChanges, isSaving, uploadBusy, publishing]);

  useEffect(() => {
    // データのロード中に検索語の変更など動作をスキップした場合の印
    let skipLoad = false;

    async function load() {
      try {
        let query = getBrowserSupabase()
          .from("articles")
          // fieldsは定義している通り、DBのprops名
          // 次の引数は、countへ条件に合う記事の正確な件数も求める指定。
          .select(fields, { count: "exact" })
          .eq("owner_id", userId);

        if (search) {
          // 句読点や記号によって検索条件が変わらないよう、PostgRESTに渡す値を引用符で囲む。
          const escaped = search.replace(/[\\%_]/g, "\\$&");
          const pattern = JSON.stringify(`%${escaped}%`);
          query = query.or(["title", "heading", "body"].map((key) => {
            return `content->>${key}.ilike.${pattern}`;
          }).join(","));
        }

        // countは、query関数を定義する際に、
        // .select(fields, { count: "exact" })関数で
        // 得られる
        const { data, error, count } = await query
          .order("updated_at", { ascending: false })
          .order("created_at", { ascending: false })
          // インデックス番号的に考えてる。
          .range(currentPage * 10, currentPage * 10 + 9);

        if (error) throw error;

        if (!skipLoad) {
          // Math.max(0, -1) は、大きい方の 0 を返す。ページ数が1ページだけの時対策。
          // `??` は、null か undefined のときだけ、右側の値を使う。
          const lastPage = Math.max(0, Math.ceil((count ?? 0) / 10) - 1);
          // 複数人での管理の場合、DBを操作して件数が変化することが起こった時の対応処理。
          currentPage > lastPage && setCurrentPage(lastPage);
          // 一覧に表示する記事をセットする。
          setArticles(data);
          setTotal(count ?? 0);
          setListError("");
        }
      } catch {
        !skipLoad && 
          setListError(
            "原稿一覧を取得できませんでした。" + 
            "通信状態とログイン状態をご確認ください。"
          );
      } finally {
        !skipLoad && setLoading(false);
      }
    }

    void load();
    
    return () => { skipLoad = true; };
  }, [userId, refresh, search, currentPage]);

  function open(article) {
    // 保存・アップロード・公開処理のいずれも実行していないときだけ、
    // 原稿を切り替えられる。
    const canOpen = !isSavingRef.current && !uploadBusy && !publishing;

    if (canOpen) {
      if (hasUnsavedChanges) {
        const discardChanges = window.confirm("未保存の変更があります。保存せずに別の原稿を開きますか？");
        if (!discardChanges) return;
      }
      const articleContents = definition.toForm(article);
      setSelectedArticle(article);
      setForm(articleContents);
      setSavedForm(articleContents);
      setMessage("");
      setSaveError("");
    }
  }

  function change(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setMessage("");
  }

  function changeExtraFields(values) {
    // 案件ごとのコンポーネントから、変更した項目を受け取る。それ以外の入力内容はそのまま保持する。
    setForm((prev) => ({ ...prev, ...values }));
    setMessage("");
  }

  async function save(event) {
    event.preventDefault();
    if (isSavingRef.current || uploadBusy || publishing) return;
    isSavingRef.current = true;
    setIsSaving(true);
    setMessage("");
    setSaveError("");
    try {
      const record = definition.toRecord(form, selectedArticle);
      const supabase = getBrowserSupabase();
      const query = selectedArticle
        ? supabase.from("articles").update(record)
          .eq("id", selectedArticle.id).eq("revision", selectedArticle.revision)
        : supabase.from("articles").insert({
          slug: `draft-${crypto.randomUUID()}`,
          ...record,
        });
      const { data, error } = await query.select(fields).single();
      
      if (error) {
        if (error.code === "PGRST116") {
          throw new Error(
            "この原稿は別の画面で更新されたか、編集権限が変わっています。" + 
            "入力内容をコピーしてから、一覧を更新して原稿を開き直してください。"
          );
        }
        throw new Error(
          "保存を確認できませんでした。入力内容は画面に残しています。通信状態をご確認ください。" + 
          "新規保存の場合は、再度保存する前に一覧を更新し、保存済みの原稿がないか確認してください。"
        );
      }
      if (!active.current) return;
      setSelectedArticle(data);
      const savedValues = definition.toForm(data);
      setForm(savedValues);
      setSavedForm(savedValues);
      setLoading(true);
      setRefresh((value) => value + 1);
      setMessage(`下書きを保存しました（${formatDate(data.updated_at)}）。公開版は変更していません。`);
    } catch (error) {
      if (active.current) setSaveError(error.message || "保存できませんでした。入力内容をコピーして保管してください。");
    } finally {
      isSavingRef.current = false;
      if (active.current) setIsSaving(false);
    }
  }

  return (
    <div className={styles.workspace}>
      <section className={styles.articleList} aria-labelledby="draft-list-title">
        <h2 id="draft-list-title">保存した原稿</h2>
        <p>保存済み原稿全体を検索し、更新が新しい順に10件ずつ表示します。</p>
        <form className={styles.form} onSubmit={(event) => {
          event.preventDefault();
          setLoading(true);
          setCurrentPage(0);
          setSearch(searchInput.trim());
          setRefresh((value) => value + 1);
        }}>
          <label htmlFor="article-search">原稿を検索（タイトル・見出し・本文）</label>
          <input
            id="article-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)} 
          />
          <div className={styles.actions}>
            <button
              type="submit"
              disabled={
                isSaving || 
                uploadBusy || 
                publishing
              }
            >
              検索
            </button>

            <button
              type="button"
              disabled={
                isSaving || 
                uploadBusy || 
                publishing
              }
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setCurrentPage(0);
                setLoading(true);
                setRefresh((value) => value + 1);
              }}
            >
              検索をクリア
            </button>
          </div>
        </form>
        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => open(null)}
            disabled={
              isSaving || 
              uploadBusy || 
              publishing
            }
          >
            新しい下書き
          </button>
          <button
            type="button"
            disabled={
              loading || 
              isSaving || 
              uploadBusy || 
              publishing
            }
            onClick={() => {
              setLoading(true);
              setRefresh((value) => value + 1);
            }}
          >
            一覧を更新
          </button>
        </div>
        {loading && <p role="status">原稿を読み込んでいます…</p>}
        {listError && <p role="alert">{listError}</p>}
        {
          !loading && !listError && articles.length === 0 
            && <p>{search ? "条件に一致する原稿はありません。" : "保存した原稿はまだありません。"}</p>
        }
        {
          !loading && !listError 
            && <p>{total}件中 {total ? currentPage * 10 + 1 : 0}〜{Math.min((currentPage + 1) * 10, total)}件</p>
        }
        <ul hidden={loading || Boolean(listError)}>
          {articles.map((article) => (
            <li key={article.id}>
              <button
                type="button"
                onClick={() => open(article)}
                disabled={
                  isSaving || 
                  uploadBusy || 
                  publishing
                }
                aria-current={selectedArticle?.id === article.id ? "true" : undefined}
              >
                <span>{article.content.title.trim() || "無題の原稿"}</span>
                <small>保存：{formatDate(article.updated_at)}</small>
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.actions}>
          <button
            type="button"
            disabled={
              loading || 
              currentPage === 0 || 
              isSaving || 
              uploadBusy || 
              publishing
            }
            onClick={() => { 
              setLoading(true); 
              setCurrentPage((value) => value - 1); 
            }}
          >
            前の10件
          </button>
          <button
            type="button"
            disabled={
              loading || 
              (currentPage + 1) * 10 >= total || 
              isSaving || 
              uploadBusy || 
              publishing
            }
            onClick={() => { 
              setLoading(true); 
              setCurrentPage((value) => value + 1); 
            }}
          >
            次の10件
          </button>
        </div>

        {
          MediaFields && 
            <>
              <h2>編集中の原稿の画像</h2>
              <p>{form.title.trim() || "無題の原稿"}の画像です。変更後は右側の下書き保存を押してください。</p>
              <div className={styles.form}>
                {/* このpropsの実体は ArticleImages.jsx です。 */}
                <MediaFields
                  key={selectedArticle?.id ?? "new"} 
                  userId={userId}
                  onMainBusy={setMainUploading}
                  onExtraBusy={setExtraUploading}
                  uploadBusy={uploadBusy}
                  values={form}
                  onChange={changeExtraFields}
                  disabled={isSaving || publishing} 
                />
              </div>
            </>
        }
      </section>
      <section aria-labelledby="draft-editor-title">
        <h2 id="draft-editor-title">{selectedArticle ? "原稿を編集" : "新しい下書き"}</h2>
        <p>ここでの保存は下書き保存です。Web公開は行いません。</p>
        <form
          onSubmit={save}
          className={styles.form}
        >
          <label htmlFor="draft-title">タイトル</label>
          <input
            id="draft-title"
            name="title"
            value={form.title}
            onChange={change}
            disabled={
              isSaving || 
              uploadBusy || 
              publishing
            } 
          />

          <label htmlFor="draft-heading">{definition.headingLabel ?? "見出し"}</label>
          <input
            id="draft-heading"
            name="heading"
            value={form.heading}
            onChange={change}
            disabled={
              isSaving || 
              uploadBusy || 
              publishing
            } 
          />

          <label htmlFor="draft-body">本文（Markdown）</label>
          <textarea
            id="draft-body"
            name="body"
            rows={16}
            value={form.body}
            onChange={change}
            disabled={
              isSaving || 
              uploadBusy || 
              publishing
            }
            aria-describedby="body-help" 
          />

          <p id="body-help">見出しは「## 見出し」、強調は「**強調**」と書けます。文章だけでも保存できます。</p>

          {/* このpropsの実体は DramaFields.jsx です。 */}
          {
            ExtraFields &&
              <ExtraFields
                featuredRefresh={refresh}
                uploadBusy={uploadBusy}
                key={selectedArticle?.id ?? "new"}
                values={form}
                onChange={changeExtraFields}
                disabled={isSaving || publishing} 
              />
          }

          <p role="status">
            {
              hasUnsavedChanges 
                ? "未保存の変更があります。" 
                : selectedArticle 
                  ? "保存済みです。" 
                  : "まだ保存していません。"
            }
          </p>
          <button
            type="submit"
            disabled={
              isSaving || 
              uploadBusy || 
              publishing || 
              (!hasUnsavedChanges && Boolean(selectedArticle))
            }
          >
            {
              isSaving 
                ? "保存しています…" 
                : "下書き保存"
            }
          </button>
        </form>

        <ArticlePreview
          form={form}
          original={selectedArticle}
          definition={definition}
          Detail={Detail} 
        />
        
        {
          selectedArticle 
            ? <PublicationControls
                key={selectedArticle.id}
                article={selectedArticle}
                hasUnsavedChanges={hasUnsavedChanges}
                disabled={isSaving || uploadBusy}
                onBusyChange={setPublishing}
                onChanged={() => { 
                  setLoading(true); 
                  setRefresh((value) => value + 1); 
                }} 
              /> 
            : <p>公開設定は、下書きを保存すると表示されます。</p>}

        {message && <p role="status">{message}</p>}

        {saveError && <p role="alert">{saveError}</p>}
      </section>
    </div>
  );
}