// @/app/formatUI/AccordionAnimation/page.jsx

import Link from "next/link";
import Accordion from "@/components/ui/Accordion";
import styles from "@/app/formatUI/formatUI.module.scss";

export const metadata = {
  title: "FAQ | UI部品集"
};

export default function AccordionAnimationPage() {
  return (
    <div className={`inner ${styles.formatUI}`}>
      <Link className={styles.link} href="/formatUI">
        UI部品集へ戻る
      </Link>

      <h1 className={styles.headingOne}>
        02.&nbsp;アコーディオン
      </h1>
      
      <div className={styles.faqGroup}>
        <Accordion question="見積もりは無料ですか？">
          <p>はい。ご相談内容を伺い、お見積もりいたします。はい。ご相談内容を伺い、お見積もりいたします。はい。ご相談内容を伺い、お見積もりいたします。はい。ご相談内容を伺い、お見積もりいたします。はい。ご相談内容を伺い、お見積もりいたします。はい。ご相談内容を伺い、お見積もりいたします。はい。ご相談内容を伺い、お見積もりいたします。</p>
        </Accordion>
        <Accordion question="どんな制作に対応していますか？">
          <p>Webサイト、印刷物、動画の制作に対応しています。Webサイト、印刷物、動画の制作に対応しています。Webサイト、印刷物、動画の制作に対応しています。</p>
          <p>ご希望の内容やスケジュールをお知らせください。ご希望の内容やスケジュールをお知らせください。ご希望の内容やスケジュールをお知らせください。</p>
        </Accordion>
        <Accordion question="原稿や写真がなくても相談できますか？">
          <p>はい。原稿の作成や写真撮影についてもご相談ください。また、動画についてもGoogle広告と連携した制作が可能です。はい。原稿の作成や写真撮影についてもご相談ください。また、動画についてもGoogle広告と連携した制作が可能です。はい。原稿の作成や写真撮影についてもご相談ください。また、動画についてもGoogle広告と連携した制作が可能です。はい。原稿の作成や写真撮影についてもご相談ください。また、動画についてもGoogle広告と連携した制作が可能です。はい。原稿の作成や写真撮影についてもご相談ください。また、動画についてもGoogle広告と連携した制作が可能です。はい。原稿の作成や写真撮影についてもご相談ください。また、動画についてもGoogle広告と連携した制作が可能です。はい。原稿の作成や写真撮影についてもご相談ください。また、動画についてもGoogle広告と連携した制作が可能です。</p>
        </Accordion>
      </div>
    </div>
  );
}