import { createCollectionPage } from "../components/collection-page.js";
import { initArticles } from "../components/articles.js";
import { initTimeline } from "../components/timeline.js";
import { bootPage } from "../core/boot.js";

bootPage();
initTimeline();
initArticles();

createCollectionPage({
  headingKey: "notesPage.heading",
  stateKey: "notes-page-state",
  collectionKey: "notes",
  showCategoryLabel: true,
  useDisplayDate: true,
});
