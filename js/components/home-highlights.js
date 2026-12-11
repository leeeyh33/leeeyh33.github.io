// Lab and Notes highlight sections on the home page.

import { loadCollection } from "../core/content.js";
import {
  formatDisplayDate,
  getLocalizedCategoryLabel,
  getLocalizedText,
  getLocalizedTitle,
  resolveAssetPath,
  sortByHighlight,
} from "../core/format.js";
import { onLocaleChange, t, whenI18nReady } from "../core/i18n.js";

const POLAROID_ROTATIONS = [-1.4, 0.5, -0.8, 1.1, -0.5, 0.8];

const renderPlaceholder = (container, key) => {
  container.innerHTML = `<div class="section-placeholder">${t(key)}</div>`;
};

const renderLab = (container, projects) => {
  if (projects.length === 0) {
    renderPlaceholder(container, "home.sections.lab.placeholder");
    return;
  }

  const cards = sortByHighlight(projects).map((project) => {
    const title = getLocalizedText(project.title);
    const tag = String(project.category || project.status || "").toLowerCase();
    const month = String(project.date || "").slice(0, 7).replace("-", ".");

    return `
      <article class="lab-news-card">
        <a class="lab-news-card-link" href="lab.html">
          <div class="lab-news-cover">
            <img src="${resolveAssetPath(project.cover)}" alt="${title}" class="lab-news-image">
            ${tag ? `<span class="lab-news-tag">${tag}</span>` : ""}
          </div>
          <time class="lab-news-date" datetime="${project.date}">${month}</time>
          <h3 class="lab-news-card-title">${title}</h3>
        </a>
      </article>
    `;
  }).join("");

  container.innerHTML = `<div class="lab-news-grid">${cards}</div>`;
};

const renderNotes = (container, posts) => {
  if (posts.length === 0) {
    renderPlaceholder(container, "home.sections.notes.placeholder");
    return;
  }

  const cards = sortByHighlight(posts).map((post, index) => {
    const title = getLocalizedTitle(post);
    const categoryKey = String(post.category || "diary").toLowerCase();
    const href = post.isPlaceholder
      ? "notes.html"
      : `./post.html?${new URLSearchParams({ slug: post.slug, collection: "notes" })}`;
    const rotation = POLAROID_ROTATIONS[index % POLAROID_ROTATIONS.length];

    return `
      <article class="home-polaroid-card" style="--home-polaroid-rotate: ${rotation}deg;">
        <a class="home-polaroid-link" href="${href}">
          <div class="home-polaroid-photo">
            <img src="${resolveAssetPath(post.cover)}" alt="${t("notesPage.coverAlt", { title })}" class="home-polaroid-image">
          </div>
          <span class="home-polaroid-category home-polaroid-category-${categoryKey}">${getLocalizedCategoryLabel(post)}</span>
          <h3 class="home-polaroid-title">${title}</h3>
          <p class="home-polaroid-date">${formatDisplayDate(post.date)}</p>
        </a>
      </article>
    `;
  }).join("");

  container.innerHTML = `
    <div class="home-polaroid-rail" tabindex="0">
      ${cards}
    </div>
  `;
};

// Load one collection into a container and keep it translated.
const mountSection = async (container, collectionName, render) => {
  if (!container) {
    return;
  }

  await whenI18nReady();

  let items = [];

  try {
    items = await loadCollection(collectionName);
  } catch (error) {
    items = [];
  }

  render(container, items);
  onLocaleChange(() => render(container, items));
};

export const initHomeHighlights = () => {
  mountSection(document.querySelector("#home-lab-highlight"), "lab", renderLab);
  mountSection(document.querySelector("#home-notes-highlight"), "notes", renderNotes);
};
