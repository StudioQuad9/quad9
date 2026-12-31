"use client";

import definition from "@/features/drama/definition.mjs";
import DramaFields from "@/features/drama/DramaFields";
import ArticleImages from "@/features/drama/ArticleImages";
import DramaDetail from "@/components/contents/DramaDetail";

function DramaPreview({ article }) {
  return <DramaDetail drama={article} />;
}

// Replace these project-specific parts when creating a separate new site.
const articleEditor = {
  definition,
  ExtraFields: DramaFields,
  MediaFields: ArticleImages,
  Detail: DramaPreview,
};

export default articleEditor;
