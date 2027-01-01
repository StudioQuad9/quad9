// @/components/contents/FeaturedArticle/index.jsx

// import Image from "next/image";
import ImageSlider from "@/components/ui/ImageSlider";
import styles from "./FeaturedArticle.module.scss";

export default function FeaturedArticle({ article, onSelect }) {
  if (!article) return null;

  const images = [article.image, ...(article.subImages ?? [])];

  return (
    <section id="featured" className={styles.section}>
      <h2>注目記事</h2>

      <article className={styles.featured}>
        <div className={styles.visual}>
          <div className="img-wrapper">
            <ImageSlider
              title={article.title}
              images={images}
              onSelect={() => onSelect(article)}
            />
          </div>
        </div>

        <div className={styles.body}>
          <h3 className={styles.title}>
            <button
              type="button"
              onClick={() => onSelect(article)}
            >
              {article.title}
            </button>
          </h3>
          {
            article.catchCopy && (
              <p className={styles.catchCopy}>
                {article.catchCopy}
              </p>
            )
          }
          {
            article.publishedAt && (
              <time 
                className={styles.date}
                dateTime={article.publishedAt}
              >
                {article.publishedAt.slice(0, 10).replaceAll("-", ".")}
              </time>
            )
          }
          {
            article.genres?.length > 0 && (
              <p className={styles.categories}>
                {article.genres.join("・")}
              </p>
            )
          }
        </div>
      </article>
    </section>
  );
}