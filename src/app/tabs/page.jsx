// @/app/tabs/page.jsx

import Tabs, { Tab } from "@/components/ui/Tabs";
import styles from "./tabs.module.scss";
import Comp01 from "@/components/tabsComps/Comp01";
import Comp02 from "@/components/tabsComps/Comp02";
import Comp03 from "@/components/tabsComps/Comp03";

export const metadata = {
  title: "タブ | タブ切替で内容を振り分ける",
};

export default function TabsPage() {
  return (
    <div className="inner">
      <h1 className={styles.headingOne}>
        タブ切替で内容を振り分ける
      </h1>

      <Tabs ariaLabel="制作サービス">
        <Tab label="Web制作">
          <Comp01 />
        </Tab>
        <Tab label="印刷・DTP">
          <Comp02 />
        </Tab>
        <Tab label="動画制作">
          <Comp03 />
        </Tab>
      </Tabs>
    </div>
  );
}