## タイトルを入力する

```text
タイトルを入力する
↓
Reactが change(event) を呼ぶ
↓
event.target は、入力したそのinput要素
↓
分割代入で、その要素の name と value を取り出す
name → "title"
value → 今入力されている文字列
↓
setFormで、ほかの項目を残してtitleを更新する
↓
Reactが再描画する
↓
value={form.title} によって、更新した値を入力欄に表示する
```

タイトルを入力すると、`onChange={change}` によって `change` 関数が呼ばれる。

```javascript
function change(event) {
  const { name, value } = event.target;
  setForm((prev) => ({ ...prev, [name]: value }));
  setMessage("");
}
```

`event.target` は、入力した `input` 要素を指す。その要素から、分割代入で二つの値を取り出す。

- `name`：`"title"`
- `value`：今、入力欄に入っている文字列

`setForm` に渡した無名関数は、変更前のStateを `prev` で受け取る。`...prev` でほかの項目を残し、`[name]: value`、つまり `title` を入力値で上書きしたオブジェクトを返す。

そのオブジェクトが新しい `form` になり、Reactが再描画する。**`value={form.title}` は、そのStateの値を入力欄に表示する。**

`setMessage("")` は、それまでのメッセージを消す。

## 「新しい下書き」を開く処理

`open` 関数は、二つの操作で共用している。

- 新しい下書きを開く：`open(null)`
- 保存した記事を開く：`open(article)`

`article` には保存済みの記事オブジェクトが入る。新規作成では記事がないので `null` を渡す。

### 1. 切り替えできるか確認する

保存・画像アップロード・公開処理のどれも実行中でなければ、`canOpen` は `true` になり、切り替え処理へ進む。

ボタンの `disabled` は、非表示ではなく「表示したまま押せなくする」指定。

### 2. 未保存の変更があれば確認する

```javascript
if (hasUnsavedChanges) {
  const discardChanges = window.confirm(
    "未保存の変更があります。保存せずに別の原稿を開きますか？"
  );
  if (!discardChanges) return;
}
```

`window.confirm()` は確認画面を表示し、押したボタンに応じた真偽値を返す。

| 押したボタン | `discardChanges` | 処理 |
|---|---|---|
| OK | `true` | 原稿の切り替えへ進む |
| キャンセル | `false` | `return` で切り替えを中止する |

変数に値が入ったから真になるのではない。返ってきた値そのものが `true` または `false`。

未保存の変更がなければ、確認画面を出さずに先へ進む。

### 3. 入力内容を用意し、Stateへ入れる

```javascript
const articleContents = definition.toForm(article);
setSelectedArticle(article);
setForm(articleContents);
setSavedForm(articleContents);
setMessage("");
setSaveError("");
```

元の変数名 `nextForm` は、内容をイメージしやすい `articleContents` に変更した。動きは同じ。

| コード | やっていること |
|---|---|
| `definition.toForm(article)` | 記事から、入力欄で扱う内容を作って返す |
| `const articleContents = ...` | 返ってきた内容を普通の変数で受け取る |
| `setSelectedArticle(article)` | 今、開いている元の記事をStateに入れる |
| `setForm(articleContents)` | 編集用のStateへ内容を入れる |
| `setSavedForm(articleContents)` | 比較の基準となるStateへ同じ内容を入れる |
| `setMessage("")` | 前のメッセージを消す |
| `setSaveError("")` | 前の保存エラーを消す |

新しい下書きでは `article` が `null` なので、空のタイトル・本文・作品情報などを用意する。`selectedArticle` も `null` になり、新規作成として扱う。

保存した記事を開く場合は、DBから取得済みのその記事の内容を使う。

**この処理ではDBへ保存しない。**

### 4. `form`・`savedForm`・DBの関係

- `form`：今、編集している内容を保持するState。
- `savedForm`：最後に保存できた内容を、比較用に保持するState。
- DB：記事の実際の保存先。

保存した記事を開くと、その内容を `form` と `savedForm` の両方へ入れる。

```text
開いた直後
form       → 保存済みの内容
savedForm  → 保存済みの内容
             同じなので、未保存の変更なし

入力を変更した後
form       → 編集した内容
savedForm  → 保存済みの内容
             違うので、未保存の変更あり
```

`savedForm` は、入力するたびにDBへ問い合わせずに比較するための、手元の控え。

**両方とも、今開いている一件分のState。** 全記事それぞれのStateを保持するわけではない。別の記事を開けば、その記事の内容へ入れ替わる。

保存に成功したら、保存結果を両方へ入れ、再び同じ内容にそろえる。

### 未確認のところと、次に読むところ

`definition` が何か、`toForm` がどこで定義され、どう処理するかは、まだ中身を確認していない。理解済みにはしない。

次は「下書き保存」を押したときの処理を読む。

```jsx
<form onSubmit={save}>
```

保存ボタンを押す  
→ フォームが送信される  
→ Reactが `save(event)` を呼ぶ  
→ `form` の内容がDBへ渡る流れを追う。