import { marked } from "../vendor/marked.esm.js";
import { findPost, loadPostMarkdown } from "../core/content.js";
import { bootPage } from "../core/boot.js";
import { formatDisplayDate, getLocalizedCategoryLabel, getLocalizedTitle } from "../core/format.js";
import { getLocale, onLocaleChange, whenI18nReady } from "../core/i18n.js";

bootPage();

const postContent = document.querySelector("#post-content");

const renderMessage = (message) => {
  if (postContent) {
    postContent.innerHTML = `<p>${message}</p>`;
  }
};

// ?contentLocale=zh forces the article language ("View original" link).
const getContentLocaleParam = () => new URLSearchParams(window.location.search).get("contentLocale") || "";

const setContentLocaleParam = (contentLocale) => {
  const url = new URL(window.location.href);

  if (contentLocale) {
    url.searchParams.set("contentLocale", contentLocale);
  } else {
    url.searchParams.delete("contentLocale");
  }

  window.history.replaceState({}, "", url);
};

// Extra blank lines in the Markdown become visible spacers (Markdown itself would collapse them).
const preserveBlankLines = (markdown) => {
  return markdown.replace(/\n{3,}/g, (match) => {
    const spacers = Array.from({ length: match.length - 2 }, () => '<div class="post-spacer" aria-hidden="true"></div>').join("\n");

    return `\n\n${spacers}\n\n`;
  });
};

const renderPost = ({ post, collection, slug, markdown, isTranslated, originalLocale }) => {
  const title = getLocalizedTitle(post);
  const categoryLabel = getLocalizedCategoryLabel(post);
  const categoryTag = post.category
    ? `<span class="post-category-tag post-category-tag-${post.category}">${categoryLabel}</span>`
    : "";
  const backHref = collection === "lab" ? "lab.html" : "notes.html";
  const originalHref = `./post.html?${new URLSearchParams({ slug, collection })}`;

  postContent.innerHTML = `
    <header class="post-header">
      <a class="page-back-button" href="${backHref}" data-i18n-aria-label="common.back" aria-label="返回">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="page-back-icon" aria-hidden="true">
          <path d="M20 20v-7a4 4 0 0 0-4-4H4"></path>
          <path d="M9 14 4 9l5-5"></path>
        </svg>
      </a>
      <h1 class="post-title">${title}</h1>
      ${categoryTag}
      <div class="post-meta">
        <span class="post-meta-avatar" aria-hidden="true">${post.avatar || "🐱"}</span>
        <span class="post-meta-author">${post.author || "cat3lee"}</span>
        <span class="post-meta-separator" aria-hidden="true">·</span>
        <span class="post-meta-date">${formatDisplayDate(post.date)}</span>
      </div>
      ${isTranslated ? `
        <p class="post-meta-note">
          <span>This post is shown in translation.</span>
          <a href="${originalHref}" class="post-meta-link" data-original-locale="${originalLocale}">View original</a>
        </p>
      ` : ""}
    </header>
    <div class="post-body">${marked.parse(preserveBlankLines(markdown), { async: false })}</div>
  `;

  // The title already shows in the header, so drop a leading "# Title" from the Markdown.
  postContent.querySelector(".post-body h1")?.remove();

  document.title = `${title || "Post"} | cat3lee`;
};

let hasLoaded = false;

const loadPost = async () => {
  hasLoaded = true;

  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");

  if (!slug) {
    renderMessage("Missing post slug.");
    return;
  }

  try {
    const { post, collection } = await findPost(slug, params.get("collection"));
    const originalLocale = post.originalLocale || "zh";
    const { markdown, isTranslated } = await loadPostMarkdown(
      slug,
      getContentLocaleParam() || getLocale(),
      originalLocale,
    );

    renderPost({ post, collection, slug, markdown, isTranslated, originalLocale });
  } catch (error) {
    renderMessage("Unable to load this post.");
  }
};

// i18n fires "change" once the first locale is ready; the fallback covers a failed locale fetch.
onLocaleChange(loadPost);
whenI18nReady().then(() => {
  if (!hasLoaded) {
    loadPost();
  }
});

postContent?.addEventListener("click", async (event) => {
  const originalLink = event.target.closest(".post-meta-link[data-original-locale]");

  if (!originalLink) {
    return;
  }

  event.preventDefault();
  setContentLocaleParam(originalLink.dataset.originalLocale);
  await loadPost();
});
