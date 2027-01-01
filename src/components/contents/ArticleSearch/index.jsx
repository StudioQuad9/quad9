// @/components/contents/ArticleSearch/index.jsx

import styles from "./ArticleSearch.module.scss";

export default function ArticleSearch({
  genres,
  searchText,
  setSearchText,
  selectedGenre,
  setSelectedGenre,
}) {
  const handleInputSearchWord = (e) => {
    setSearchText(e.target.value)
  };
  
  const handleSelectedGenreName = (e) => {
    setSelectedGenre(e.target.value)
  };
  
  return (
    <div className={styles.search}>
      <label className={styles.field}>
        <span>全文検索</span>
        <input 
          type="search"
          value={searchText}
          placeholder="記事を検索"
          onChange={handleInputSearchWord}
        />
      </label>

      <label htmlFor="" className={styles.field}>
        <span>ジャンル</span>
        <select
          value={selectedGenre}
          onChange={handleSelectedGenreName}
        >
          <option value="all">全て</option> 
          {
            genres.map((genre) => (
              <option 
                key={genre}
                value={genre}
              >
                {genre}
              </option>
            ))
          }
        </select>
      </label>
    </div>
  );
}