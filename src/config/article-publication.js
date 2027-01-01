// @/src/config/article-publication.js

import ArticleArchive from "@/components/contents/ArticleArchive";
import { publicationToArticle } from "@/lib/articles/blog-publication.mjs" ;

const articlePublication = {
  title: "Web Foundation",
  List: ArticleArchive,
  toPublic: publicationToArticle,
  listProp: "articles",
  about: "共通UI部品と、記事の投稿・管理・公開機能を備えたWEB制作の雛形です。",
};

export default articlePublication;