import { createCollectionPage } from "../components/collection-page.js";
import { bootPage } from "../core/boot.js";

bootPage();

createCollectionPage({
  headingKey: "notesPage.heading",
  stateKey: "notes-page-state",
  collectionKey: "notes",
  showCategoryLabel: true,
  useDisplayDate: true,
});
