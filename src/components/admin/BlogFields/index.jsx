// @/app/components/admin/BlogFields/page.jsx

import FeaturedStatus from "@/components/admin/FeaturedStatus";
import styles from "@/app/admin/admin.module.scss";

export default function BlogFields({
  values,
  onChange,
  disabled,
  uploadBusy,
  featuredRefresh 
}) {
  function change(event) {
    const { name, value, checked, type } = event.target;
    onChange({ [name]: type === "checkbox" ? checked : value });
  }
  return (
    <>
      <fieldset
        className={styles.metadataGroup}
        disabled={disabled || uploadBusy}
      >
        <legend>記事情報</legend>

        <label htmlFor="article-genres">カテゴリー</label>
        <textarea 
          id="article-genres"
          name="genres"
          rows={3}
          placeholder={"Web制作\n映像制作"}
          value={values.genres}
          onChange={change}
        />
          
        <label className={styles.checkboxLabel}>
          <input
            name="featured"
            type="checkbox"
            checked={values.featured}
            onChange={change} 
          />
          注目特集にする
        </label>

        <FeaturedStatus
          refresh={featuredRefresh}
          requested={values.featured} 
        />
      </fieldset>

      <fieldset
        className={styles.metadataGroup}
        disabled={disabled || uploadBusy}
      >
        <legend>動画</legend>

        <label htmlFor="article-youtubeId">YouTube動画ID</label>
        <input
          id="article-youtubeId"
          name="youtubeId"
          value={values.youtubeId}
          onChange={change}
          placeholder="jdu3hAAmFtk"
          aria-describedby="youtube-help" 
        />
        <p id="youtube-help">
          YouTube動画URLの11文字のIDを入力してください。
        </p>
      </fieldset>
    </>
  );
}
