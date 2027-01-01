"use client";

import definition from "@/lib/articles/blog-definition.mjs";
import BlogFields from "@/components/admin/BlogFields";
import ArticleImages from "@/components/admin/ArticleImages";
import ArticleDetail from "@/components/contents/ArticleDetail";

function BlogPreview({ article }) {
  return <ArticleDetail article={article} />;
}

const articleEditor = {
  definition,
  ExtraFields: BlogFields,
  MediaFields: ArticleImages,
  Detail: BlogPreview,
};

export default articleEditor;
