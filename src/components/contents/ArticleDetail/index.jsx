// @/components/contents/ArticleDetail/index.jsx

"use client";

import { useState } from "react";
import ImageSlider from "@/components/ui/ImageSlider";
import ReactMarkdown from "react-markdown";
import styles from "./ArticleDetail.module.scss";

export default function ArticleDetail({ article, asPage = false }) {
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const Title = asPage ? "h1" : "h2";
  const images = [article.image, ...(article.subImages ?? [])]
    .filter(Boolean);

  return (
    <article className={`${styles.detail} ${asPage ? styles.page : ""}`}>
      <Title className={styles.title}>
        {article.title}
      </Title>
      {
        article.publishedAt && (
          <p className={styles.information}>
            <time dateTime={article.publishedAt}>
              {article.publishedAt.slice(0, 10).replaceAll("-", ".")}
            </time>
          </p>
        )
      }
      {
        images.length > 0 && (
          <ImageSlider 
            title={article.title}
            images={images}
          />
        )
      }
      {
        article.genres?.length > 0 && (
          <p className={styles.information}>
            {article.genres.join("・")}
          </p>
        )
      }
      {
        article.youtubeId && (
          <div className={styles.youtube}>
            <iframe 
              className={isVideoLoaded ? styles.isLoaded : ""}
              src={`https://www.youtube-nocookie.com/embed/${article.youtubeId}`} 
              title={`${article.title}の動画`}
              allowFullScreen
              onLoad={() => setIsVideoLoaded(true)}
            />
          </div>
        )
      }

      {
        article.catchCopy && (
          <p className={styles.catchCopy}>{article.catchCopy}</p>
        )
      }

      <div className={styles.body}>
        <ReactMarkdown
          skipHtml
          components={{
            a: ({children, href, title}) => (
              <a
                href={href}
                title={title}
                target="_blank"
                rel="noopener noreferrer"
              >
                {children}
              </a>
            )
          }}
        >
          {article.body}
        </ReactMarkdown>
      </div>
    </article>
  );
}