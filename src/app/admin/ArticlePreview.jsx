// @/app/admin/AdminPreview.jsx

"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";

export default function ArticlePreview({ form, original, definition, Detail }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");

  function open() {
    try {
      setPreview(definition.toPreview(form, original));
      setError("");
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
      >
        記事をプレビュー
      </button>

      <p>保存前の入力内容を、公開時と同じ記事表示で確認します。</p>

      {
        error && <p role="alert">プレビューを開けません：{error}</p>
      }

      <Modal
        isOpen={Boolean(preview)}
        onClose={() => setPreview(null)}
        ariaLabel="記事プレビュー"
      >
        {preview && <Detail article={preview} />}
      </Modal>
    </>
  );
}
