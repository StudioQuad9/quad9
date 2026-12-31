// @/app/page.js

import SideBarMenu from "@/components/ui/SideBarMenu";
import { navigationItems } from "@/data/navigationItems";
export default async function Home() {
  return (
    <div className="inner">
      <div className="two-column">
        <aside>
          <SideBarMenu items={navigationItems} />
        </aside>

        <div className="sample-page">
          <h1>Web Foundation</h1>

          <section id="web">
            <h2>Web開発</h2>
            <div className="sample-page__content">now painting</div>
          </section>
          <section id="movie">
            <h2>映像制作</h2>
            <div className="sample-page__content">now painting</div>
          </section>
          <section id="print">
            <h2>印刷</h2>
            <div className="sample-page__content">now painting</div>
          </section>
          <section id="about">
            <h2>私たちについて</h2>
            <div className="sample-page__content">now painting</div>
          </section>
          <section id="access">
            <h2>アクセス</h2>
            <div className="sample-page__content">now painting</div>
          </section>
        </div>

      </div>
    </div>
  );
}