| UI部品 | 状況 |
|---|---|
| Header / Footer | 完成 |
| GlobalMenu / MobileMenu | 完成 |
| SideBarMenu | 完成 |
| Accordion / Disclosure / FAQ | 完成 |
| Modal | 完成 |
| Tabs | 実装まで完了 |
| Drawer | 次に制作 |
| Popover | 未着手 |
| Tooltip | 未着手 |
| Slider | 既存実装あり |
| Button | 既存実装あり |

## 1. トップページの構成

添付のワイヤーフレームを参考に、次の順番を提案します。

| 順番 | セクション | 内容 |
|---|---|---|
| 01 | Header | ロゴ・グローバルメニュー・スマホメニュー |
| 02 | Hero | メインコピー・写真 |
| 03 | About | 会社・サービスの紹介 |
| 04 | Service | サービス一覧 |
| 05 | Technology | 使用技術・対応領域 |
| 06 | Voice | お客様の声 |
| 07 | News | お知らせ一覧 |
| 08 | Contact | お問い合わせへの誘導 |
| 09 | Footer | サイト情報・メニュー |

## 2. デザイン方針

- 白を基調にする
- 罫線で区切る
- 文字の大小でメリハリをつける
- 写真を生かす
- 装飾を極力減らす
- アクセントカラーを1色に絞る

## 3. 最初に作る共通部品

- Header / Footer
- GlobalMenu / MobileMenu
- FAQ --Accordion
- Disclosure --Accordion
- Modal
- Slider
- Popover
- Drawer
- Tabs
- Tooltip
- Button

管理機能は別に整理します。

- Login
- Admin
- 記事管理
- 画像・PDF管理
- Supabaseとの接続

## 4. 次の作業
| 部品 | 用途 | 優先度 |
|---|---|---|
| `Accordion` | FAQ、質問と回答 | 完成済み |
| `AccordionMenu` | スマホメニュー、サイドバー | 完成済み |
| `Disclosure` | 続きを読む、補足説明、商品仕様 | 作る |
| `Modal` | 確認画面、問い合わせ、画像拡大 | 完成済み |
| `Popover` | ボタン付近に説明や操作項目を表示 | 作る候補 |
| `Drawer` | 画面の端から検索条件や設定を表示 | 作る候補 |
| `Tabs` | ボタンで表示内容を切り替える | 作る |
| `Tooltip` | ホバー・フォーカスで短い説明を表示 | 後でよい |


私の推奨制作順
① Tabs
ページ内のコンテンツ構成に直接関わります。

例えば「製品情報」「仕様」「料金」をクリックして、同じ場所の内容を切り替えます。

選択状態、表示パネル、キーボード操作の設計が必要なので、今回の中では丁寧に作りたい部品です。
② Drawer
画面の左右などからパネルを出します。

既存の Modal の背景制御やフォーカス管理を活かせる可能性があります。スライドする方向やパネルの配置が主な違いです。
③ Popover
ボタンの近くに情報や操作パネルを表示します。

表示位置、画面端での調整、外側クリックや Escape で閉じる処理を考えます。
④ Tooltip
短い補足説明を表示します。

ホバーとキーボードフォーカスへの対応が中心です。説明内にボタンやリンクを置く場合は、Popover の方が適しています。
⑤ Slider
既存の SliderFade・`SliderSlide` の仕様とスタイルを確認します。
⑥ Button
既存の Button のスタイルを確認して完了です。
進め方
Tabs → Drawer → Popover → Tooltip → Slider → Button




