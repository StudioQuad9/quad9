// @/components/Footer/index.jsx

import Link from "next/link";
import {
  navigationItems,
  utilityItems,
  linkMySites,
} from "@/data/navigationItems";
import ModalTrigger from "@/components/ui/ModalTrigger";
import PrivacyPolicyContent from "@/components/ui/PrivacyPolicyContent";
import styles from "./Footer.module.scss";

const modalContents = {
  privacy: <PrivacyPolicyContent />,
};

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="inner">
        <div className={styles.footerMain}>
          <div className={styles.flexWrapper}>
            <Link href="/" className={styles.logo}>
              Web Foundation
            </Link>

            <nav
              className={styles.navigation}
              aria-label="フッター・ナビゲーション"
            >
              <ul className={styles.navList}>
                {navigationItems.map(({ id, href, label }) => (
                  <li key={id}>
                    {href
                      ? <Link href={href}>{label}</Link>
                      : <span>{label}</span>
                    }
                  </li>
                ))}
              </ul>

              <ul className={styles.linkMySites}>
                {linkMySites.map(({ id, label }) => (
                  <li key={id}>
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className={styles.footerSub}>
            <div className={styles.campanyName}>
              © Web Foundation Co., Ltd.
            </div>

            <nav aria-label="ポリシー">
              <ul className={styles.subList}>
                {utilityItems.map(({ id, type, href, label }) => (
                  <li key={id}>
                    {type === "modal" && modalContents[id]
                      ? (
                          <ModalTrigger label={label}>
                            {modalContents[id]}
                          </ModalTrigger>
                        )
                      : <Link href={href}>{label}</Link>
                    }
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}