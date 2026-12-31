# 解説

## タブキーでメニューを操作する

```text
@/components/ui/Modal/index.jsx
```

### ① `useRef` で DOM をつかむ

```jsx
const modalRef = useRef(null);
const closeButtonRef = useRef(null);
```

JSX の実際の HTML 要素を JavaScript から操作するためです。

```jsx
<button ref={closeButtonRef}>
```

これで以下が使えます。

```js
closeButtonRef.current?.focus();
```

閉じるボタンにフォーカスを移します。

### ② `useEffect` で開閉を監視

```js
useEffect(() => {
  if (!isOpen || !isMounted) return;

  const previousElement = document.activeElement;

  closeButtonRef.current?.focus();

  return () => {
    previousElement?.focus();
  };
}, [isOpen, isMounted]);
```

理解のために簡略化しています。

- 開く前のフォーカス位置を記憶する。
- 開いたら閉じるボタンへ移す。
- 閉じたら元の位置へ戻す。

### ③ Tab キーを制御する

```js
if (event.shiftKey && document.activeElement === first) {
  event.preventDefault();
  last.focus();
} else if (!event.shiftKey && document.activeElement === last) {
  event.preventDefault();
  first.focus();
}
```

モーダル内のフォーカスが循環する仕組みです。

| 操作 | 動作 |
|---|---|
| 最後で `Tab` | 最初へ戻る |
| 最初で `Shift + Tab` | 最後へ移る |

`querySelectorAll()` は、その循環に使うボタンやリンクを集めています。

---

**今は全部を暗記しなくて大丈夫です。**

今回の制作で覚えてほしいのは、次の対応です。

| React・JavaScript | 役割 |
|---|---|
| `useState` | 開閉状態を管理 |
| `useRef` | HTML 要素を参照 |
| `useEffect` | 状態の変化に応じて処理 |
| `focus()` | フォーカスを移動 |
| `preventDefault()` | キーの標準動作を止める |

これらは Modal 以外の UI 部品でも活用できます。