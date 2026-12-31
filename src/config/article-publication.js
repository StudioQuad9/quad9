import DramaArchive from "@/components/contents/DramaArchive";
import { publicationToDrama } from "@/features/drama/publication.mjs";

// Public presentation is a project choice, separate from the common DB reader.
const articlePublication = {
  title: "Web Foundation",
  List: DramaArchive,
  toPublic: publicationToDrama,
  listProp: "dramas",
  about: "共通UI部品と、記事の投稿・管理・公開機能を備えたWEB制作の雛形です。",
};

export default articlePublication;
