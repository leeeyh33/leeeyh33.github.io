const postContent = document.querySelector("#post-content");

const getLocale = () => (typeof window.getLocale === "function" ? window.getLocale() : "zh");

const getContentLocaleFromParams = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get("contentLocale") || "";
};

const updateContentLocaleParam = (contentLocale) => {
  const url = new URL(window.location.href);

  if (contentLocale) {
    url.searchParams.set("contentLocale", contentLocale);
  } else {
    url.searchParams.delete("contentLocale");
  }

  window.history.replaceState({}, "", url);
};

const formatPostDate = (dateString) => {
  const date = new Date(dateString);
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
};

const getLocalizedTitle = (postMeta) => {
  if (postMeta.title && typeof postMeta.title === "object") {
    const locale = getLocale();
    return postMeta.title[locale] || postMeta.title[postMeta.originalLocale] || Object.values(postMeta.title)[0] || "";
  }

  return postMeta.title || "";
};

const renderPostMessage = (message) => {
  if (!postContent) {
    return;
  }

  postContent.innerHTML = `<p>${message}</p>`;
};

const preserveMarkdownBlankLines = (markdown) => {
  return markdown.replace(/\n{3,}/g, (match) => {
    const extraBreaks = match.length - 2;
    const spacers = Array.from({ length: extraBreaks }, () => "<div class=\"post-spacer\" aria-hidden=\"true\"></div>").join("\n");

    return `\n\n${spacers}\n\n`;
  });
};

const renderMarkdown = (markdown) => {
  const preservedMarkdown = preserveMarkdownBlankLines(markdown);

  if (window.marked && typeof window.marked.parse === "function") {
    return window.marked.parse(preservedMarkdown);
  }

  return preservedMarkdown
    .split(/\n{2,}/)
    .map((block) => `<p>${block.trim()}</p>`)
    .join("");
};

const fetchMarkdownForLocale = async (slug, locale, originalLocale) => {
  const candidates = [];

  if (locale) {
    candidates.push({
      url: `./posts/${slug}.${locale}.md`,
      isTranslated: locale !== originalLocale,
    });
  }

  if (originalLocale && originalLocale !== locale) {
    candidates.push({
      url: `./posts/${slug}.${originalLocale}.md`,
      isTranslated: false,
    });
  }

  candidates.push({
    url: `./posts/${slug}.md`,
    isTranslated: false,
  });

  for (const candidate of candidates) {
    const response = await fetch(candidate.url);

    if (!response.ok) {
      continue;
    }

    return {
      markdown: await response.text(),
      isTranslated: candidate.isTranslated,
    };
  }

  throw new Error("Post not found");
};

const loadPost = async () => {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");

  try {
    if (!slug) {
      renderPostMessage("Missing post slug.");
      return;
    }

    const postIndexResponse = await fetch("./data/notes.json");

    if (!postIndexResponse.ok) {
      throw new Error("Notes metadata not found");
    }

    const posts = await postIndexResponse.json();
    const postMeta = posts.find((post) => post.slug === slug);

    if (!postMeta) {
      throw new Error("Post metadata not found");
    }

    const localizedTitle = getLocalizedTitle(postMeta);
    const originalLocale = postMeta.originalLocale || "zh";
    const requestedContentLocale = getContentLocaleFromParams();
    const contentLocale = requestedContentLocale || getLocale();
    const { markdown, isTranslated } = await fetchMarkdownForLocale(
      slug,
      contentLocale,
      originalLocale,
    );
    const html = renderMarkdown(markdown);

    if (postContent) {
      const categoryLabel = window.siteContentUtils.getLocalizedCategoryLabel(postMeta);
      const categoryTag = postMeta.category
        ? `<span class="post-category-tag post-category-tag-${postMeta.category}">${categoryLabel}</span>`
        : "";

      postContent.innerHTML = `
        <header class="post-header">
          <a class="page-back-button" href="notes.html" data-i18n-aria-label="common.back" aria-label="返回">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="page-back-icon" aria-hidden="true">
              <path d="M20 20v-7a4 4 0 0 0-4-4H4"></path>
              <path d="M9 14 4 9l5-5"></path>
            </svg>
          </a>
          <h1 class="post-title">${localizedTitle}</h1>
          ${categoryTag}
          <div class="post-meta">
            <span class="post-meta-avatar" aria-hidden="true">${postMeta.avatar || "🐱"}</span>
            <span class="post-meta-author">${postMeta.author || "cat3lee"}</span>
            <span class="post-meta-separator" aria-hidden="true">·</span>
            <span class="post-meta-date">${formatPostDate(postMeta.date)}</span>
          </div>
          ${isTranslated ? `
            <p class="post-meta-note">
              <span>This post is shown in translation.</span>
              <a
                href="./post.html?slug=${slug}"
                class="post-meta-link"
                data-original-locale="${originalLocale}"
              >View original</a>
            </p>
          ` : ""}
        </header>
        <div class="post-body">${html}</div>
      `;
    }

    const bodyFirstHeading = postContent?.querySelector(".post-body h1");

    if (bodyFirstHeading) {
      bodyFirstHeading.remove();
    }

    document.title = `${localizedTitle || "Post"} | cat3lee`;
  } catch (error) {
    renderPostMessage("Unable to load this post.");
  }
};

loadPost();

window.addEventListener("i18n:change", () => {
  loadPost();
});

if (postContent) {
  postContent.addEventListener("click", async (event) => {
    const originalLink = event.target.closest(".post-meta-link[data-original-locale]");

    if (!originalLink) {
      return;
    }

    event.preventDefault();
    updateContentLocaleParam(originalLink.dataset.originalLocale);
    await loadPost();
  });
}
