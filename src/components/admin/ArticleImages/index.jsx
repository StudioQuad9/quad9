// @/components/admin/ArticleImages/index.jsx

import ImageUpload, { ImagePreview } from "@/app/admin/ImageUpload";
import styles from "@/app/admin/admin.module.scss";

export default function ArticleImages({
  values,
  onChange,
  disabled,
  userId,
  onMainBusy,
  onExtraBusy,
  uploadBusy 
}) {
  function change(event) {
    const { name, value } = event.target;
    onChange({ [name]: value });
  }
  return (
      <fieldset className={styles.metadataGroup} disabled={disabled}>
        <legend>画像</legend>

        <p>ファイルを選ぶとアップロードが始まります。完了後に下書き保存を押してください。</p>

        <ImageUpload
          userId={userId}
          label="メイン画像をアップロード"
          value={values.image}
          disabled={disabled || uploadBusy}
          onBusyChange={onMainBusy}
          onUploaded={(reference) => onChange({ image: reference })} 
        />

        <label htmlFor="article-image">メイン画像</label>
        <input 
          id="article-image"
          name="image"
          disabled={uploadBusy}
          value={values.image}
          onChange={change}
          placeholder="/pict/example.webp"
        />

        <ImagePreview value={values.image} />

        <ImageUpload
          userId={userId}
          label="追加画像をアップロード"
          value=""
          disabled={disabled || uploadBusy}
          onBusyChange={onExtraBusy}
          onUploaded={(reference) => {
            onChange({ 
              subImages: [values.subImages.trim(), reference]
                .filter(Boolean)
                .join("\n") 
            })
          }} 
        />

        <label htmlFor="article-subImages">追加画像（1行に1画像）</label>
        <textarea 
          id="article-subImages"
          name="subImages" 
          disabled={uploadBusy}
          rows={3}
          value={values.subImages}
          onChange={change}
        />

        {
          values.subImages
            .split(/\r?\n/)
            .map((value) => value.trim())
            .filter(Boolean)
            .map((value, index) => (
              <ImagePreview
                key={`${index}-${value}`}
                value={value}
              />
            ))
        }
      </fieldset>
  );
}
