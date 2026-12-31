// @/app/formatUI/BtnToggleAnimation/page.jsx

import Link from "next/link";
import TogglePanel from "./TogglePanel";
import styles from "@/app/formatUI/formatUI.module.scss";

export const metadata = {
  title: "トグル・ボタン | UI部品集"
};

export default function BtnToggleAnimationPage() {
  return (
    <div className={`inner ${styles.formatUI}`}>
      <Link className={styles.link} href="/formatUI">
        UI部品集へ戻る
      </Link>

      <h1 className={styles.headingOne}>
        01.&nbsp;ボタン
      </h1>
      <p>ここに共通ボタンの使用例を配置します。</p>

      <TogglePanel />
    </div>
  );
}