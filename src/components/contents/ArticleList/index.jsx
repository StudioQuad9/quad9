// @/components/contents/ArticleList/index.jsx

import ArticleCard from "@/components/contents/ArticleCard";
import styles from "./ArticleList.module.scss";

export default function ArticleList({
  articles,
  onSelect,
  searchText,
  selectedGenre
}) {
  const isSearching = searchText.trim() !== "" || selectedGenre !== "all";

  return (
    <section id="articles">
      <h2
        className={styles.heading}
        data-reveal
      >
        Article
      </h2>

      {
        isSearching && (
          <p className={styles.resultComment}>
            {
              articles.length > 0
                ? `${articles.length}件の作品が該当しました。`
                : "該当する作品はありません。"
            }
          </p>
        )
      }

      <ul className={styles.list}>
        {articles.map((article, index) => (
          <li
            key={article.id}
            className={styles.item}
            data-reveal
          >
            <ArticleCard
              article={article}
              order={index + 1}
              onSelect={onSelect}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}