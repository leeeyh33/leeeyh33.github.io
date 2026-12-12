// Articles list on the Blog page: one ruled row per article (date + title).

import { loadCollection } from "../core/content.js";
import { getLocalizedText } from "../core/format.js";
import { onLocaleChange, whenI18nReady } from "../core/i18n.js";

export const initArticles = async () => {
  const list = document.querySelector("#articles-list");

  if (!list) {
    return;
  }

  await whenI18nReady();

  let items = [];

  try {
    items = await loadCollection("articles");
  } catch (error) {
    items = [];
  }

  const sorted = [...items].sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const render = () => {
    list.innerHTML = sorted.map((item) => {
      const date = String(item.date || "").slice(0, 7).replace("-", ".");
      const external = /^https?:/.test(item.url || "");

      return `
        <li class="article-row">
          <a class="article-link" href="${item.url || "#"}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>
            <time class="article-date" datetime="${item.date}">${date}</time>
            <span class="article-title">${getLocalizedText(item.title)}</span>
          </a>
        </li>`;
    }).join("");
  };

  render();
  onLocaleChange(render);
};
