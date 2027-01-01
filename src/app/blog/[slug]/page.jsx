// @/app/blog/[slug]/page.jsx

import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedArticle } from "@/lib/articles/publications";
import { publicationToArticle } from "@/lib/articles/blog-publication.mjs";
import ArticleDetail from "@/components/contents/ArticleDetail";

export const dynamic = "force-dynamic";

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const record = await getPublishedArticle(slug);

  if (!record) {
    notFound();
  }

  const article = publicationToArticle(record);

  return (
    <div className="inner">
      <Link href="/blog">
        ブログ一覧へ戻る
      </Link>

      <ArticleDetail
        article={article}
        asPage
      />
    </div>
  );
}