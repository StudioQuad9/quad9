// @/lib/articles/blog-definition.mjs

import { articleToForm, formToArticle } from "./article-form.mjs";
import { metadataToFields, fieldsToMetadata } from "./blog-fields.mjs";
import { publicationToArticle } from "./blog-publication.mjs";

const BlogDefinition = {
  type: "article",
  headingLabel: "キャッチ・コピー",
  createEmptyForm() {
    return articleToForm(null, metadataToFields);
  },
  toForm(article) {
    return articleToForm(article, metadataToFields);
  },
  toRecord(form, original) {
    return formToArticle(form, original, fieldsToMetadata, "article");
  },
  toPreview(form, original) {
    const record = this.toRecord(form, original);
    
    return publicationToArticle({
      ...record,
      slug: original?.slug ?? "preview",
      content: {
        ...record.content,
        title: record.content.title.trim() || "タイトル未入力",
      },
    });
  },
};

export default BlogDefinition;
