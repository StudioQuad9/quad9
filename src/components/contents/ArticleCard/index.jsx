// @/components/contents/ArticleCard/index.jsx

import Link from "next/link";
import Image from "next/image";
import styles from "./ArticleCard.module.scss";

export default function ArticleCard({ article, order, onSelect }) {
  const displayOrder = String(order).padStart(2, "0");

  return (
    <article className={styles.card}>
      <div className="img-wrapper">
        <Image
          src={article.image}
          alt=""
          width={1920}
          height={1076}
          unoptimized={/^https?:/.test(article.image) || article.image.startsWith("/api/article-images/")}
        />
      </div>

      <div className={styles.body}>
        <div className={styles.heading}>
          <span className={styles.order}>
            {displayOrder}
          </span>
          <h3 className={styles.title}>
            {/* <button
              type="button"
              className={styles.link}
              onClick={() => onSelect(article)}
            >
              {article.title}
            </button> */}
            <Link
              href={`/blog/${encodeURIComponent(article.id)}`}
              className={styles.link}
            >
              {article.title}
            </Link>
          </h3>
        </div>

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
              {article.genres.join(".")}
            </p>
          )
        }
      </div>
    </article>
  );
}