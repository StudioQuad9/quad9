// @/app/blog/page.jsx

import { getPublishedArticles } from "@/lib/articles/publications";
import publication from "@/config/article-publication";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  let items;
  try {
    const records = await getPublishedArticles();
    items = records.map(publication.toPublic);
  } catch {
    return (
      <div className="inner">
        <h1>{publication.title}</h1>
        <p role="alert">公開記事を読み込めませんでした。時間をおいてページを再読み込みしてください。</p>
      </div>
    );
  }
  const List = publication.List;
  
  return (
    <div className="inner">
      <List {...{ [publication.listProp]: items }} />
    </div>
  );
}
