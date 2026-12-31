// @/app/faq/page.jsx

import Disclosure from "@/components/ui/Disclosure";
import styles from "./faq.module.scss";

const faqItems = [
  {
    id: "about",
    question: "Web Foundationとは何ですか？",
    answer: "Webサイト制作に必要な共通部品や基本構成をまとめた開発基盤です。",
  },
  {
    id: "components",
    question: "どのような部品がありますか？",
    answer: "ヘッダー、フッター、メニュー、アコーディオン、モーダルなどがあります。",
  },
  {
    id: "responsive",
    question: "スマートフォンにも対応していますか？",
    answer: "画面幅に応じてレイアウトやナビゲーションを切り替えます。",
  },
];

const disclosureItems = [
  {
    id: "contact",
    title: "お問い合わせ",
    label: "ご相談前の準備",
    content: [
      "ご相談内容や、ご希望の納期をお知らせください。",
      "参考サイトなどがあると、打ち合わせがスムーズに進みます。",
    ],
  },
  {
    id: "production",
    title: "制作について",
    label: "制作の進め方",
    content: [
      "ヒアリングを通じて、ご要望を整理します。",
      "構成設計、デザイン、実装、公開前の確認へと進みます。",
    ],
  },
  {
    id: "maintenance",
    title: "運用について",
    label: "公開後の更新",
    content: [
      "公開後の情報更新や機能追加についてご相談いただけます。",
      "定期的なメンテナンスにも対応します。",
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <section className="inner narrow">
        <h1>FAQ</h1>

        <div className="item">
          <h2>よくある質問</h2>
          {
            faqItems.map(({ id, question, answer }) => (
              <Disclosure key={id} className={styles.hogehoge} label={question}>
                <p>{answer}</p>
              </Disclosure>
            ))
          }
        </div>

        <div className={`item ${styles.cards}`}>
          {
            disclosureItems.map(({ id, title, label, content }) => (
              <div key={id} className={styles.infoCard}>
                <h3>{title}</h3>
                <Disclosure
                  label={label}
                  openEyeCatch="Click!"
                  closeEyeCatch="Close..."
                  variant="card"
                >
                  {
                    content.map((c, index) => (
                      <p key={index}>{c}</p>
                    ))
                  }
                </Disclosure>
              </div>
            ))
          }
        </div>

        <Disclosure
          label="続きを読む"
          closeLabel="閉じる"
          variant="text"
        >
          <p>ここに続きの文章が表示されます。</p>
        </Disclosure>
      </section>
    </>
  );  
}