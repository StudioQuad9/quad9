// @/app/formatUI/SliderSlideAnimation/page.jsx

import Link from "next/link";
import Image from "next/image";
import SliderSlide from "@/components/ui/SliderSlide";
import styles from "@/app/formatUI/formatUI.module.scss";

import image01 from "/public/pict/waapi_image01.jpg";
import image02 from "/public/pict/waapi_image02.jpg";
import image03 from "/public/pict/waapi_image03.jpg";

export const metadata = {
  title: "スライド・スライダー | UI部品集"
};

export default function SliderSlideAnimationPage() {
  return (
    <div className={`inner ${styles.formatUI}`}>
      <Link className={styles.link} href="/formatUI">
        UI部品集へ戻る
      </Link>

      <h1 className={styles.headingOne}>
        05.&nbsp;フェード・スライダー
      </h1>

      <SliderSlide>
        <Image 
          src={image01}
          alt="スライド写真1"
          fill
          sizes="100vw"
          loading="eager"
        />
        <Image 
          src={image02}
          alt="スライド写真2"
          fill
          sizes="100vw"
          loading="eager"
        />
        <Image 
          src={image03}
          alt="スライド写真3"
          fill
          sizes="100vw"
          loading="eager"
        />
      </SliderSlide>
    </div>
  );
}

