// Common manuscript fields. Project-specific fields are supplied by the definition.
export function emptyArticleContent() {
  return { title: "", heading: "", body: "", bodyFormat: "markdown" };
}

export function articleToForm(article, metadataToFields) {
  return {
    ...metadataToFields(article?.metadata),
    ...emptyArticleContent(),
    ...article?.content,
  };
}

export function formToArticle(form, original, fieldsToMetadata, articleType) {
  // Only content fields go to content; the project converter selects metadata fields.
  return {
    type: original?.type ?? articleType,
    content: {
      ...original?.content,
      title: form.title,
      heading: form.heading,
      body: form.body,
      bodyFormat: form.bodyFormat,
    },
    metadata: fieldsToMetadata(form, original?.metadata),
  };
}

export function hasFormChanges(form, savedForm) {
  // 入力内容はJSONで扱える値で構成されており、オブジェクトのキーの並び順は比較に影響しない。
  const keys = new Set([
    ...Object.keys(form), 
    ...Object.keys(savedForm)
  ]);
  
  return [...keys].some(
    (key) => JSON.stringify(form[key]) !== JSON.stringify(savedForm[key]),
  );
}
