確認しました。**石﨑さんの設計には、引き継ぐ価値の高い仕組みがかなりあります。**

実際のコード・SQL・テストを確認しました。`npm test` も実行し、5件すべて成功しています。

## 1. 必ず引き継ぐ設計

| 機能 | 引き継ぐ価値 |
|---|---|
| 下書きと公開版の分離 | 編集中の記事が勝手に公開されない |
| プレビュー | 保存前でも記事を確認できる |
| 特集記事の自動切り替え | 新しい特集を公開すると、以前の特集指定が外れる |
| 管理者認証 | 許可した人だけ記事を管理できる |
| RLS | DB側でもアクセスを制限する |
| 原稿の更新番号 `revision` | 別画面からの編集による上書きを防ぐ |
| 画像の非公開保存 | 下書き画像が公開前に見られない |
| 画像の再開可能アップロード | 通信が切れた場合に送信を再開できる |
| 保存中の操作制限 | 二重保存や処理途中の原稿切り替えを防ぐ |
| 未保存の警告 | 編集内容の消失を防ぐ |
| 管理画面の検索・ページ分割 | 原稿が増えても探せる |
| Markdown本文 | Webと印刷用原稿の共通化につながる |
| 公開・非公開の切り替え | 公開を取り下げても原稿が残る |

**これらは基本的に維持しましょう。**

## 2. 特に壊してはいけないファイル

| ファイル | 守る仕組み |
|---|---|
| `/Users/tk-mba/書類/_work/quad9/src/app/admin/DraftWorkspace.jsx` | 保存・編集・未保存管理 |
| `/Users/tk-mba/書類/_work/quad9/src/app/admin/PublicationControls.jsx` | 公開・更新・非公開 |
| `/Users/tk-mba/書類/_work/quad9/src/app/admin/AdminAccess.jsx` | ログイン・管理者確認 |
| `/Users/tk-mba/書類/_work/quad9/src/app/admin/ImageUpload.jsx` | 画像アップロード |
| `/Users/tk-mba/書類/_work/quad9/src/app/admin/ArticlePreview.jsx` | プレビュー |
| `/Users/tk-mba/書類/_work/quad9/src/lib/articles/article-form.mjs` | 入力と保存データの変換 |
| `/Users/tk-mba/書類/_work/quad9/src/lib/uploads/resumable.js` | 画像転送の再開 |

この部分は、ブログの入力項目を整理する際にも維持します。

## 3. 見落としたくない仕様

### 記事URL

`DraftWorkspace.jsx` は現在、次の形式でURLの識別名を生成します。

```js
slug: `draft-${crypto.randomUUID()}`,
```

公開後もこの名前が残ります。現在の画面には変更欄がありません。

長く使うなら、**公開前に記事URLを設定できる設計**を検討する価値があります。

### 公開日の扱い

現在は初回公開時にDBが自動設定します。更新時には初回公開日が維持されます。

この仕組みは残せます。日付を手入力したい場合は追加設計が必要です。

### 画像の公開制御

画像は非公開バケットに保存し、公開記事で使用される画像だけを閲覧可能にする設計です。

ここは特に重要です。SQLの画像用ポリシーも引き継ぎます。

### 特集記事

新しい特集を公開すると、以前の特集が自動解除されます。

この設計は今回確認したとおり、残します。

## 4. 削除してよいドラマ専用項目

- `score`
- `seasons`
- `year`
- `platforms`
- `quote`
- `quoteBy`

専用の引用欄は削除しても、Markdownの引用は利用できます。

`reviewTitle` は `catchCopy`、`review` は `body` に変更します。

## 5. テストにも注意

現在の `npm test` は成功していますが、旧ドラマ項目を確認するテストも含まれています。

また、DB用のテストは以下に別途存在します。

- `/Users/tk-mba/書類/_work/quad9/supabase/tests/check-articles.mjs`
- `/Users/tk-mba/書類/_work/quad9/supabase/tests/check-foundation.mjs`

今回、この2つは実行していません。実行には別途 `PGlite` が必要で、現在の環境には入っていません。

## 私の判断

**石﨑さんの保存・公開・認証・画像・特集の設計は引き継ぎます。**

変更の中心はブログの入力項目と公開表示です。記事URLの扱いも整えてから、新しいSupabaseへ進むのがよいです。

今回は点検だけ行い、ファイルとDBは変更していません。