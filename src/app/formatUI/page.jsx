// @/app/formatUI/page.jsx

import Link from "next/link";
import styles from "./formatUI.module.scss";

export const metadata = {
  title: "UI部品集"
};

export default function formatUI() {
  return (
    <div className={`inner ${styles.formatUI}`}>
      <h1 className={styles.headingOne}>UI部品集</h1>
      <p>共通部品の使い方と動作を確認するページです。</p>

      <ul className={styles.list}>
        <li>
          <Link href="/formatUI/BtnToggleAnimation">
            01.&nbsp;ボタン
          </Link>
        </li>
        <li>
          <Link href="/formatUI/SliderFadeAnimation">
            02.&nbsp;フェード・スライダー
          </Link>
        </li>
        <li>
          <Link href="/formatUI/SliderSlideAnimation">
            03.&nbsp;スライド・スライダー
          </Link>
        </li>
      </ul>
    </div>
  );
}