import { createCollectionPage } from "../components/collection-page.js";
import { bootPage } from "../core/boot.js";

bootPage();

createCollectionPage({
  headingKey: "labPage.heading",
  stateKey: "lab-page-state",
  collectionKey: "lab",
});
