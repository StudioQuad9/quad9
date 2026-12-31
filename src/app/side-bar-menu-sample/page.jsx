// @/app/side-bar-menu-sample/page.jsx

import SideBarMenu from "@/components/ui/SideBarMenu";
import { navigationItems } from "@/data/navigationItems"
import styles from "./side-bar-menu-sample.module.scss";

export const metadata = {
  title: "サイド・バー・メニュー | UI部品集",
};

export default function SlideBarMenuSamplePage() {
  return (
    <div className="inner">
      <h1 className={styles.headingOne}>
        サイド・バー・メニュー
      </h1>

      <div className={styles.sidebarLayout}>
        <div className={styles.sideBarMenu}>
          <SideBarMenu items={navigationItems} />
        </div>

        <div className={styles.contents}>
          <section>
            <h2 id="web">Web制作</h2>
            <div className={styles.wrapper}>
              <p>Webサイトの企画・制作を行います。</p>
            </div>
          </section>

          <section>
            <h2 id="print">印刷・DTP</h2>
            <div className={styles.wrapper}>
              <p>パンフレットや各種印刷物を制作します。</p>
            </div>
          </section>

          <section>
            <h2 id="movie">動画制作</h2>
            <div className={styles.wrapper}>
              <p>紹介動画やプロモーション動画を制作します。</p>
            </div>
          </section>

          <section>
            <h2 id="company">会社概要</h2>
            <div className={styles.wrapper}>
              <p>会社についての情報を掲載します。</p>
            </div>
          </section>

          <section>
            <h2 id="access">アクセス</h2>
            <div className={styles.wrapper}>
              <p>所在地や交通案内を掲載します。</p>
            </div>
          </section>
        </div>      
      </div>
    </div>
  );
}