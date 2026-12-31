// @/app/about/page.jsx

import Tabs, { Tab } from "@/components/ui/Tabs";
import WebDevelopment from "@/components/contents/WebDevelopment";
import VideoProduction from "@/components/contents/VideoProduction";
import Printing from "@/components/contents/Printing";
import styles from "./about.module.scss";

export default async function AboutPage() {
  return (
    <div className="inner">
      <h1>私たちについて</h1>

      <div className={styles.wrapper}>
        <Tabs ariaLabel="制作内容">
          <Tab label="Web開発">
            <section id="web">
              <WebDevelopment />
            </section>
          </Tab>  
          <Tab label="映像制作">
            <section id="movie">
              <VideoProduction />
            </section>
          </Tab>  
          <Tab label="印刷">
            <section id="print">
              <Printing />
            </section>
          </Tab>
        </Tabs>
      </div>
    </div>
  );
}
