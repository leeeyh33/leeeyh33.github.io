import { loadCollection } from "../core/content.js";
import {
  formatDisplayDate,
  formatPublishedDate,
  getLocalizedCategoryLabel,
  getLocalizedTitle,
  resolveAssetPath,
} from "../core/format.js";
import { onLocaleChange, t, whenI18nReady } from "../core/i18n.js";

// Shared card grid for the Lab and Notes pages. collectionKey picks the data/<name>.json index.
export const createCollectionPage = ({
  headingKey,
  stateKey,
  collectionKey,
  gridSelector = "#notes-grid",
  tabsSelector = ".notes-tab",
  showCategoryLabel = false,
  useDisplayDate = false,
}) => {
  const grid = document.querySelector(gridSelector);
  const tabs = document.querySelectorAll(tabsSelector);
  let sortedPosts = [];
  let currentCategory = "all";

  // Lab and Notes share this renderer; page-specific setup stays in lab.js/notes.js.
  const createCard = (post) => {
    const localizedTitle = getLocalizedTitle(post);
    const postParams = new URLSearchParams({ slug: post.slug });
    const categoryLabel = getLocalizedCategoryLabel(post);
    const categoryMarkup = showCategoryLabel && categoryLabel
      ? `<span class="note-card-category note-card-category-${post.category}">${categoryLabel}</span>`
      : "";
    const dateLabel = useDisplayDate
      ? formatDisplayDate(post.date)
      : formatPublishedDate(post.date);

    // Keep the collection in the URL so post.html can read the right metadata file first.
    if (collectionKey) {
      postParams.set("collection", collectionKey);
    }

    return `
      <article class="note-card">
        <a class="note-card-link" href="./post.html?${postParams.toString()}">
          <div class="note-card-preview">
            <div class="note-paper">
              <img src="${resolveAssetPath(post.cover)}" alt="${t("notesPage.coverAlt", { title: localizedTitle })}" class="note-paper-image">
            </div>
          </div>
          ${categoryMarkup}
          <h2 class="note-card-title">${localizedTitle}</h2>
          <p class="note-card-meta">${dateLabel}</p>
        </a>
      </article>
    `;
  };

  const savePageState = () => {
    sessionStorage.setItem(stateKey, JSON.stringify({
      category: currentCategory,
      scrollY: window.scrollY,
    }));
  };

  const applyActiveTab = (category) => {
    tabs.forEach((item) => {
      item.classList.toggle("active", item.dataset.category === category);
    });
  };

  const renderPosts = (category = "all") => {
    if (!grid) {
      return;
    }

    currentCategory = category;

    const filteredPosts = sortedPosts.filter((post) => {
      return category === "all" ? true : post.category === category;
    });

    const cardsMarkup = filteredPosts.map(createCard).join("");

    grid.innerHTML = `
      <h1 class="sr-only" id="notes-page-title">${t(headingKey)}</h1>
      ${cardsMarkup}
    `;
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const category = tab.dataset.category || "all";

      applyActiveTab(category);
      renderPosts(category);
    });
  });

  if (grid) {
    grid.addEventListener("click", (event) => {
      const cardLink = event.target.closest(".note-card-link");

      if (!cardLink) {
        return;
      }

      savePageState();
    });
  }

  const loadPosts = async () => {
    await whenI18nReady();

    const posts = await loadCollection(collectionKey);

    sortedPosts = [...posts].sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    const savedState = sessionStorage.getItem(stateKey);

    if (!savedState) {
      applyActiveTab("all");
      renderPosts("all");
      return;
    }

    try {
      const { category = "all", scrollY = 0 } = JSON.parse(savedState);

      applyActiveTab(category);
      renderPosts(category);

      requestAnimationFrame(() => {
        window.scrollTo(0, scrollY);
        sessionStorage.removeItem(stateKey);
      });
    } catch (error) {
      sessionStorage.removeItem(stateKey);
      applyActiveTab("all");
      renderPosts("all");
    }
  };

  loadPosts();

  onLocaleChange(() => {
    if (!sortedPosts.length) {
      return;
    }

    applyActiveTab(currentCategory);
    renderPosts(currentCategory);
  });
};
