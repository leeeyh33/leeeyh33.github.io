// Projects and Notes highlight sections on the home page.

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

// Nothing to show yet: leave the section body empty (title and "see more" link stay).
const renderPlaceholder = (container) => {
  container.innerHTML = "";
};

// Projects: newest first, one long scrolling list (no separate page).
const renderLab = (container, allProjects, limit = Infinity) => {
  const projects = [...allProjects].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, limit);
  if (projects.length === 0) {
    renderPlaceholder(container);
    return;
  }

  const sorted = [...projects].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const years = [];

  sorted.forEach((project) => {
    const year = String(project.date || "").slice(0, 4);
    let group = years.find((entry) => entry.year === year);

    if (!group) {
      group = { year, items: [] };
      years.push(group);
    }

    group.items.push(project);
  });

  container.innerHTML = years.map(({ year, items }) => `
    <div class="project-year">
      <div class="project-list">
        ${items.map((project) => {
          const title = getLocalizedText(project.title);
          const description = getLocalizedText(project.description);
          const cover = project.cover
            ? `<img src="${resolveAssetPath(project.cover)}" alt="${t("home.sections.lab.coverAlt", { title })}" class="project-cover-image">`
            : "";
          const links = (project.links || []).map((link) => `
            <a class="project-link" href="${link.url}"${/^https?:/.test(link.url) ? ' target="_blank" rel="noopener noreferrer"' : ""}>
              <span class="project-link-text">${t(`home.sections.lab.links.${link.type}`)}</span><span class="project-link-arrow" aria-hidden="true">↗</span>
            </a>`).join("");

          return `
            <article class="project-item">
              <div class="project-cover">${cover}</div>
              <div class="project-body">
                <h4 class="project-title">${title}</h4>
                ${description ? `<p class="project-description">${description}</p>` : ""}
                ${links ? `<div class="project-links">${links}</div>` : ""}
              </div>
            </article>`;
        }).join("")}
      </div>
    </div>
  `).join("");
};

const renderNotes = (container, posts) => {
  if (posts.length === 0) {
    renderPlaceholder(container);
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

const HOME_PROJECT_LIMIT = 4;

// limit = how many projects to show (the home page shows 4, the Projects page shows all).
export const mountProjects = (container, limit = Infinity) => {
  return mountSection(container, "lab", (target, items) => renderLab(target, items, limit));
};

export const initHomeHighlights = () => {
  return mountProjects(document.querySelector("#home-lab-highlight"), HOME_PROJECT_LIMIT);
};
