// @/components/contents/ArticleArchive/index.jsx

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FeaturedArticle from "@/components/contents/FeaturedArticle";
import ArticleSearch from "@/components/contents/ArticleSearch";
import ArticleList from "@/components/contents/ArticleList";
import styles from "./ArticleArchive.module.scss";

export default function ArticleArchive({ articles = [] }) {
  const router = useRouter();

  const [searchText, setSearchText] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");

  const handleSelectArticle = (article) => {
    router.push(`/blog/${encodeURIComponent(article.id)}`);
  };

  const genres = [...new Set(articles.flatMap((article) => article.genres))];
  
  const normalizedSearchText = searchText.trim().toLowerCase();
  
  const isSearching = normalizedSearchText !== "" || selectedGenre !== "all";
  
  const visibleArticles = articles.filter((article) => {
    const searchTarget = [
      article.title,
      article.catchCopy,
      article.body,
      article.genres.join(" "),
    ].filter(Boolean).join(" ").toLocaleLowerCase();

    const matchesSearch = 
      normalizedSearchText === "" ||
      searchTarget.includes(normalizedSearchText);

    const matchesGenre = 
      selectedGenre === "all" ||
      article.genres.includes(selectedGenre)

    return matchesSearch && matchesGenre;
  });

  const highlightedFearureArticle = articles.find((article) => {
    return article.featured;
  });

  const otherArticles = visibleArticles
    .filter((article) => isSearching || !article.featured)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  
  return (
    <div className={styles.archive}>
      {
        articles.length === 0 && (
          <p>公開中の記事はまだありません。</p>
        )
      }
      {
        !isSearching && (
          <FeaturedArticle
            article={highlightedFearureArticle} 
            onSelect={handleSelectArticle}
          />
        )
      }
      <ArticleSearch
        genres={genres}
        searchText={searchText}
        setSearchText={setSearchText}
        selectedGenre={selectedGenre}
        setSelectedGenre={setSelectedGenre}
        />
      
      <ArticleList 
        articles={otherArticles} 
        onSelect={handleSelectArticle}
        searchText={searchText}
        selectedGenre={selectedGenre}
      />
    </div>
  );
}