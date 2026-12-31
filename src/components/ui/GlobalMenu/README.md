`GlobalMenu` のディレクトリに `README.md` として保存するとよいでしょう。

````markdown
# GlobalMenu の仕組み

## 1. コンポーネントの役割

`GlobalMenu` はメニュー全体の開閉状態を管理する。

`GlobalMenuGroup` は各メニュー項目を表示し、マウスやキーボードの操作を受け取る。

## 2. State の定義

```jsx
const [openId, setOpenId] = useState(null);
```

| 名前 | 役割 |
|---|---|
| `openId` | 現在開いているメニューのID |
| `setOpenId` | `openId` を更新する関数 |
| `null` | どのメニューも開いていない状態 |

## 3. Props を子に渡す

```jsx
<GlobalMenuGroup
  key={group.id}
  group={group}
  isOpen={openId === group.id}
  onOpen={() => setOpenId(group.id)}
  onClose={() => setOpenId(null)}
/>
```

| Props | 型 | 内容 |
|---|---|---|
| `group` | オブジェクト | メニューのデータ |
| `isOpen` | 真偽値 | メニューが開いているか |
| `onOpen` | 関数 | メニューを開くための処理 |
| `onClose` | 関数 | メニューを閉じるための処理 |

## 4. Props を子で受け取る

```jsx
function GlobalMenuGroup({
  group,
  isOpen,
  onOpen,
  onClose,
}) {
```

親から渡された Props を分割代入で取り出す。

## 5. React のイベントと関数を結び付ける

```jsx
<li
  onMouseEnter={onOpen}
  onFocus={onOpen}
>
```

- `onMouseEnter` は React のイベント用 Props。
- `onFocus` も React のイベント用 Props。
- `onOpen` は自分たちで定義した関数。

マウスが入ると、React が `onOpen` を呼び出す。

```jsx
onMouseEnter={onOpen}
```

この時点では関数を渡している。

```jsx
onMouseEnter={onOpen()}
```

この書き方ではレンダリング中に関数を実行してしまう。

## 6. マウスを乗せたときの処理の流れ

1. 「サービス」にマウスが入る。
2. React が `onMouseEnter` を検知する。
3. `onOpen` が呼び出される。
4. `setOpenId("services")` が実行される。
5. `openId` が `"services"` に更新される。
6. `GlobalMenu` が再レンダリングされる。
7. 各項目の `isOpen` が再計算される。
8. サービスの子メニューが表示される。

```jsx
isOpen={openId === group.id}
```

| メニュー | 比較 | 結果 |
|---|---|---|
| サービス | `"services" === "services"` | `true` |
| 会社案内 | `"services" === "company"` | `false` |

## 7. HTML 属性に状態を渡す

```jsx
<li data-open={isOpen}>
```

HTML では以下のように出力される。

```html
<li data-open="true">
```

`data-open` は CSS から開閉状態を参照するために使う。

```scss
.group {
  &[data-open="true"] {
    .arrow {
      transform: rotate(135deg);
    }
  }
}
```

## 8. 子メニューの表示

```jsx
<div
  className={styles.panel}
  aria-hidden={!isOpen}
  inert={!isOpen}
  style={{
    height: isOpen ? "auto" : "0px",
  }}
>
```

| 属性 | 役割 |
|---|---|
| `style` | パネルの高さを切り替える |
| `aria-hidden` | 支援技術への公開状態を切り替える |
| `inert` | 閉じたパネルの操作やフォーカスを無効にする |

## 9. 主なイベント用 Props

| Props | 発生するタイミング |
|---|---|
| `onMouseEnter` | マウスが入る |
| `onMouseLeave` | マウスが出る |
| `onFocus` | フォーカスを得る |
| `onBlur` | フォーカスを失う |
| `onKeyDown` | キーを押す |
| `onClick` | クリックする |

`inert` は HTML 属性であり、イベント用 Props ではない。

## 10. 理解の要点

- State は `GlobalMenu` が管理する。
- Props を使って子にデータや関数を渡す。
- 子がイベントを受け取る。
- 子から渡された関数を呼び出す。
- 親の State が更新される。
- React が再レンダリングする。
- 新しい Props に応じて表示が変わる。

この流れを理解すると、モーダル、アコーディオン、スマホメニューにも応用できる。
````

特に **6番の処理の流れ** が今回の理解の中心です。