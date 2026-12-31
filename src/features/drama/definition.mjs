import { articleToForm, formToArticle } from "../../lib/articles/article-form.mjs";
import { metadataToFields, fieldsToMetadata } from "./fields.mjs";
import { publicationToDrama } from "./publication.mjs";

// This project's input contract. New sites replace this definition, not the editor.
const dramaDefinition = {
  type: "drama-review",
  headingLabel: "レビュー見出し",
  createEmptyForm() {
    return articleToForm(null, metadataToFields);
  },
  toForm(article) {
    return articleToForm(article, metadataToFields);
  },
  toRecord(form, original) {
    return formToArticle(form, original, fieldsToMetadata, "drama-review");
  },
  toPreview(form, original) {
    const record = this.toRecord(form, original);
    return publicationToDrama({
      ...record,
      slug: original?.slug ?? "preview",
      content: { ...record.content, title: record.content.title.trim() || "タイトル未入力" },
    });
  },
};

export default dramaDefinition;
