# AdminAccess.jsx：コードと値の流れ

このコンポーネントは、ログイン状態と管理者権限を確認し、表示する画面を切り替える。

以下は、**未ログインで管理画面を開き、ログインして原稿画面が表示されるまで**の主な流れ。

## 1. 管理画面を開く

Reactが `AdminAccess()` を実行する。

```js
const [access, setAccess] = useState({ status: "checking" });
```

最初の `access` には、次のオブジェクトが入る。

```js
{ status: "checking" }
```

この時点では、`useEffect` に渡した関数や、定義した `login()`・`logout()` の中身は実行しない。

JSXを返すと、ReactがDOMへ反映する。`access.status` が `"checking"` なので、「ログイン状態を確認しています…」が表示される。

## 2. Effectが実行され、監視を登録する

画面への反映後、ReactがEffectの中身を実行する。

```js
let active = true;
let generation = 0;
let subscription;
let reserveId;
```

変数を用意し、`verify()` を定義する。**定義しただけでは、まだ `verify()` の中身は実行しない。**

続いて、Supabaseを操作するためのオブジェクトを受け取る。

```js
const supabase = getBrowserSupabase();
```

そのオブジェクトを使い、認証状態の監視を登録する。

```js
({
  data: { subscription }
} = supabase.auth.onAuthStateChange(() => {
  clearTimeout(reserveId);
  reserveId = setTimeout(verify, 0);
}));
```

ここには、二つの流れがある。

- **渡すもの**：認証状態の通知が来たときに実行してほしいコールバック関数。
- **受け取るもの**：監視登録を管理するオブジェクト。

Supabaseの戻り値の `data.subscription` を取り出し、変数 `subscription` に入れる。

`subscription` は、後で監視を解除するときに使う。**コールバック内の処理結果や、`setTimeout` の予約番号ではない。**

## 3. 現在のログイン状態を確認する

監視を登録した後、次の行へ進む。

```js
void verify();
```

ここで `verify()` を呼び、先頭から実行する。

```js
const current = ++generation;
```

`generation` を1増やし、その値を今回の `current` に入れる。

続いて、stateを更新するための関数を定義する。

```js
const update = (value) =>
  (active && current === generation) && setAccess(value);
```

この関数は、後で確認結果を `access` に入れるために使う。

次にSupabaseへ、現在ログインしているユーザーを問い合わせる。

```js
const supabase = getBrowserSupabase();

const { data: { user }, error } =
  await supabase.auth.getUser();
```

`await` のところで、**`verify()` の続きは通信結果が返るまで待つ。**

返ってきたオブジェクトから、次の値を取り出す。

| 変数 | 受け取るもの |
|---|---|
| `user` | ユーザー情報。取得できなければ `null` |
| `error` | エラー情報。エラーがなければ `null` |

呼び出し元は `void verify()` なので、`verify()` の完了を待たずに先へ進み、後始末の関数をReactへ返す。**この時点で後始末を実行するわけではない。**

## 4. 未ログインなら、ログインフォームを表示する

通信結果が返り、`verify()` の続きが動く。

```js
if (error || !user) {
  update({ status: "requireLogin" });
  return;
}
```

エラーがある、またはユーザー情報がない場合、`update()` に次のオブジェクトを渡す。

```js
{ status: "requireLogin" }
```

`update()` の条件を満たせば、そのオブジェクトが `setAccess()` に渡る。

```js
setAccess({ status: "requireLogin" });
```

Reactが再描画し、次の条件に合うログインフォームを表示する。

```jsx
{access.status === "requireLogin" && (
  // ログインフォーム
)}
```

`return` により、**今回の `verify()` は終了する。** この先の管理者確認には進まない。

## 5. 入力してログインボタンを押す

フォームには、次の指定がある。

```jsx
<form onSubmit={login} className={styles.form}>
```

フォームを送信すると、Reactが `login(event)` を呼ぶ。

```js
event.preventDefault();
setBusy(true);
setMessage("");
```

通常のフォーム送信によるページ移動を止め、処理中にし、前回のメッセージを消す。

```js
const form = event.currentTarget;
const fields = new FormData(form);
```

送信されたフォームを `form` に入れ、入力値を取り出すための `fields` を作る。

```js
const { error } =
  await getBrowserSupabase().auth.signInWithPassword({
    email: String(fields.get("email")).trim(),
    password: String(fields.get("password")),
  });
```

入力されたメールアドレスとパスワードをSupabaseへ送り、結果を待つ。

成功時は、フォームの入力を消す。

```js
form.reset();
```

最後に、成功・失敗にかかわらず処理中の状態を解除する。

```js
setBusy(false);
```

**`setBusy(false)` が管理者確認を呼ぶわけではない。**

## 6. ログイン成功の通知で、コールバックが動く

ログインに成功すると、Supabaseから認証状態の通知が届く。

すると、手順2で登録したコールバックが呼ばれる。

```js
() => {
  clearTimeout(reserveId);
  reserveId = setTimeout(verify, 0);
}
```

まず、前の実行予約が残っていれば取り消す。

```js
clearTimeout(reserveId);
```

次に、`verify` を後で実行するよう予約する。

```js
reserveId = setTimeout(verify, 0);
```

`setTimeout()` が返した予約番号を、`reserveId` に保存する。

このコールバックでは予約だけを行い、処理をSupabaseへ返す。その後、ブラウザの実行できるタイミングで `verify()` が呼ばれる。

> `subscription` は監視を解除するためのもの。  
> `reserveId` は実行予約を取り消すための番号。  
> 二つは別のもの。

## 7. `verify()` が、もう一度先頭から動く

前回終了した場所の続きではなく、**新しい呼び出しとして先頭から実行する。**

再びユーザー情報を取得する。

```js
const { data: { user }, error } =
  await supabase.auth.getUser();
```

今度はログイン済みなので、ユーザー情報を取得できる。

```js
if (error || !user) {
  update({ status: "requireLogin" });
  return;
}
```

エラーがなく `user` があれば、この `if` の中へは入らず、管理者確認へ進む。

## 8. 管理者登録を確認する

取得した `user.id` を使い、`article_admins` を調べる。

```js
const { data: admin, error: membershipError } = await supabase
  .from("article_admins")
  .select("user_id")
  .eq("user_id", user.id)
  .maybeSingle();
```

返された結果を、名前を付けて受け取る。

| 変数 | 受け取るもの |
|---|---|
| `admin` | 該当する管理者登録のデータ。なければ `null` |
| `membershipError` | 問い合わせのエラー情報 |

問い合わせに失敗した場合は、エラー表示へ切り替えて終了する。

```js
if (membershipError) {
  update({ status: "error", email: user.email });
  return;
}
```

成功した場合は、管理者登録の有無で状態を決める。

```js
update({
  status: admin ? "checkedAdmin" : "denied",
  email: user.email,
  userId: user.id,
});
```

このオブジェクトが `update()` から `setAccess()` へ渡り、`access` が更新される。

## 9. 管理画面が表示される

Reactが再描画する。

管理者であれば、`access.status` は `"checkedAdmin"` なので、次のJSXが表示される。

```jsx
{access.status === "checkedAdmin" && (
  <>
    <p>ログインしました。記事の管理者として確認できました。</p>
    <p>{access.email}</p>
    <DraftWorkspace
      key={access.userId}
      userId={access.userId}
      onDirtyChange={setHasUnsavedChanges}
      onSavingChange={setIsDraftSaving}
    />
  </>
)}
```

**認証状態の監視は、ログイン成功をきっかけに `verify()` を呼び直し、管理画面の表示へつなぐ場所で役立っている。**

## 10. 管理画面を離れたら、後始末する

「公開サイトに戻る」を押して `/admin` から `/` へ移動すると、`AdminAccess` が画面から外れる。

Reactが、Effectから受け取っていた後始末の関数を実行する。

```js
return () => {
  active = false;
  generation++;
  clearTimeout(reserveId);
  subscription?.unsubscribe();
};
```

| 処理 | 目的 |
|---|---|
| `active = false` | 終了したEffectからstateを更新させない |
| `generation++` | 進行中の古い確認結果を無効扱いにする |
| `clearTimeout(reserveId)` | まだ実行待ちの `verify` の予約を取り消す |
| `subscription?.unsubscribe()` | Supabaseへ登録した認証状態の監視を解除する |

**ログアウトして `/admin` に残るだけなら、`AdminAccess` は外れないため、この後始末は実行されない。**

## 流れを読むときの注意

- 関数は、定義しただけでは中身を実行しない。呼ばれたときに先頭から実行する。
- `[]` のEffectは、通常のstate更新による再描画では再実行しない。
- 登録済みの監視は、Effectを再実行しなくても通知を受け取る。
- 初期状態や認証情報の更新の通知でも、コールバックが呼ばれる。
- 開発時のStrict Modeでは、確認のためEffectの開始・後始末が追加で行われる場合がある。
- ログイン関数の終了と、通知から始まる確認処理の完了は、通信のタイミングによって前後する。