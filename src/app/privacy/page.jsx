// @/app/privacy/page.jsx

import ModalTrigger from "@/components/ui/ModalTrigger";
import PrivacyPolicyContent from "@/components/ui/PrivacyPolicyContent";
import styles from "./privacy.module.scss";

export const metadata = {
  title: "個人情報保護方針 | Web Foundation",
  description: "サンプル・サイトにおける個人情報の取扱いについての案内です。",
};

export default function PrivacyPage() {
  return (
    <div className={styles.privacyPage}>
      <ModalTrigger label={"プライバシーポリシー"}>
        <PrivacyPolicyContent />
      </ModalTrigger>

      <PrivacyPolicyContent />
    </div>
  );
}