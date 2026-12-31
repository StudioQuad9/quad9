// @/app/formatUI/BtnToggleAnimation/TogglePanel.jsx

"use client";

import { useState, useId } from "react";
import Button from "@/components/ui/Button";
import BtnToggle from "@/components/ui/BtnToggle";
import BtnSwitch from "@/components/ui/BtnSwitch";
import styles from "@/app/formatUI/formatUI.module.scss";

export default function TogglePanel() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleDetails = () => {
    setIsOpen((prev) => !prev);
  };

  const detailsId = useId();

  return (
    <>
      <div className={styles.wrapper}>
        <BtnToggle
          isActive={isOpen}
          onClick={toggleDetails}
          activeLabel="閉じる"
          aria-expanded={isOpen}
          aria-controls={detailsId}
        >
          詳細を見る
        </BtnToggle>

        <BtnSwitch
          isActive={isOpen}
          onClick={toggleDetails}
        >
          詳細表示
        </BtnSwitch>
                
        <div 
          id={detailsId}
          className={styles.details}
          hidden={!isOpen}
        >
          <h2 className={styles.heading}>サービスの詳細</h2>
          <p>
            Webサイト、印刷物、動画の制作に対応しています。
          </p>
        </div>
      </div>

      <section className={styles.buttonExample}>
        <h2 className={styles.heading}>共通ボタン</h2>
        <Button
          onClick={() => setIsOpen(false)}
          disabled={!isOpen}
        >
          リセット
        </Button>
      </section>
    </>
  );
}