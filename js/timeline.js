const timelineList = document.querySelector("#home-timeline-list");
const timelineDataUrl = "./data/timeline.json";

const timelineIcons = {
  notes: `
    <svg class="timeline-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">
      <path d="M7 4h8l3 3v13H7V4Z"></path>
      <path d="M15 4v4h4M9.5 12h5M9.5 16h4"></path>
    </svg>
  `,
  lab: `
    <svg class="timeline-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">
      <path d="M10 3h4M12 3v6l-6 10h12L12 9"></path>
    </svg>
  `,
  external: `
    <svg class="timeline-link-icon timeline-link-icon-fallback" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" focusable="false">
      <path d="M7 17 17 7"></path>
      <path d="M9 7h8v8"></path>
      <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"></path>
    </svg>
  `,
  x: `
    <svg class="timeline-link-icon timeline-brand-icon timeline-x-brand-icon" role="img" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"></path>
    </svg>
  `,
  github: `
    <svg class="timeline-link-icon timeline-brand-icon timeline-github-brand-icon" role="img" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path>
    </svg>
  `,
};

const escapeTimelineText = (value = "") => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
};

const getTimelineLocale = () => {
  return typeof window.getLocale === "function" ? window.getLocale() : "zh";
};

const getLocalizedTimelineValue = (value) => {
  if (value && typeof value === "object") {
    const locale = getTimelineLocale();
    return value[locale] || value.zh || value.en || value.ja || Object.values(value)[0] || "";
  }

  return value || "";
};

const getTimelineLinkKind = (href = "") => {
  if (!href) {
    return "none";
  }

  if (/^(?:https?:)?\/\//.test(href)) {
    try {
      const hostname = new URL(href).hostname.replace(/^www\./, "");

      if (hostname === "x.com" || hostname === "twitter.com") {
        return "x";
      }

      if (hostname === "github.com") {
        return "github";
      }
    } catch (error) {
      return "external";
    }

    return "external";
  }

  if (href.includes("collection=lab") || href.includes("lab.html") || href.includes("/lab/")) {
    return "lab";
  }

  if (href.includes("post.html") || href.includes("notes.html") || href.includes("/notes/")) {
    return "notes";
  }

  return "notes";
};

const getTimelineFaviconUrl = (href = "") => {
  try {
    const url = new URL(href, window.location.href);

    if (url.origin === window.location.origin) {
      return "";
    }

    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(url.hostname)}&sz=64`;
  } catch (error) {
    return "";
  }
};

const getTimelineIndicator = (href = "") => {
  const kind = getTimelineLinkKind(href);

  if (kind === "external") {
    const faviconUrl = getTimelineFaviconUrl(href);
    const favicon = faviconUrl
      ? `<img class="timeline-link-favicon" src="${escapeTimelineText(faviconUrl)}" alt="" loading="lazy" onerror="this.hidden=true; this.nextElementSibling.hidden=false;">`
      : "";

    return `
      <span class="timeline-link-indicator timeline-link-indicator-external" aria-hidden="true">
        ${favicon}
        <span class="timeline-link-fallback" ${favicon ? "hidden" : ""}>${timelineIcons.external}</span>
      </span>
    `;
  }

  if (kind === "x") {
    return `<span class="timeline-link-indicator timeline-link-indicator-x" aria-hidden="true">${timelineIcons.x}</span>`;
  }

  if (kind === "github") {
    return `<span class="timeline-link-indicator timeline-link-indicator-github" aria-hidden="true">${timelineIcons.github}</span>`;
  }

  if (kind === "lab") {
    return `<span class="timeline-link-indicator timeline-link-indicator-lab" aria-hidden="true">${timelineIcons.lab}</span>`;
  }

  return `<span class="timeline-link-indicator timeline-link-indicator-notes" aria-hidden="true">${timelineIcons.notes}</span>`;
};

const formatTimelineText = (text = "") => {
  return escapeTimelineText(text).replace(/\n/g, "<br>");
};

const getTimelineInitial = (name = "") => {
  return escapeTimelineText(String(name).trim().charAt(0) || "X");
};

const createXTimelineContent = (item, date, localizedText) => {
  const author = escapeTimelineText(item.author || "X");
  const handle = escapeTimelineText(item.handle || "");
  const preview = item.preview || {};
  const previewDomain = escapeTimelineText(preview.domain || "");
  const previewTitle = escapeTimelineText(getLocalizedTimelineValue(preview.title));
  const previewImage = preview.image
    ? `<img class="timeline-x-preview-image" src="${escapeTimelineText(preview.image)}" alt="">`
    : `<div class="timeline-x-preview-placeholder">${previewTitle || previewDomain || "Preview"}</div>`;

  const previewMarkup = previewDomain || previewTitle || preview.image
    ? `
      <div class="timeline-x-preview">
        ${previewImage}
        <div class="timeline-x-preview-meta">
          ${previewDomain ? `<span class="timeline-x-preview-domain">${previewDomain}</span>` : ""}
          ${previewTitle ? `<span class="timeline-x-preview-title">${previewTitle}</span>` : ""}
        </div>
      </div>
    `
    : "";

  return `
    <time class="timeline-date" datetime="${date}">${date}</time>
    <div class="timeline-x-post">
      <div class="timeline-x-header">
        <span class="timeline-x-avatar">${getTimelineInitial(item.author)}</span>
        <span class="timeline-x-author">
          <strong>${author}</strong>
          ${handle ? `<small>${handle}</small>` : ""}
        </span>
        <span class="timeline-x-corner-icon">${timelineIcons.x}</span>
      </div>
      <p class="timeline-x-text">${formatTimelineText(localizedText)}</p>
      ${previewDomain ? `<p class="timeline-x-domain">${previewDomain}</p>` : ""}
      ${previewMarkup}
    </div>
  `;
};

const getTimelineCardKindClass = (item) => {
  if (item.type === "x") {
    return " timeline-card-x";
  }

  if (item.href) {
    const kind = getTimelineLinkKind(item.href);

    if (kind === "notes") {
      return " timeline-card-note";
    }

    if (kind === "lab") {
      return " timeline-card-lab";
    }
  }

  return "";
};

const getTimelineLinkAttrs = (href = "") => {
  const kind = getTimelineLinkKind(href);

  return kind === "external" || kind === "x" || kind === "github"
    ? ' target="_blank" rel="noreferrer"'
    : "";
};

const createTimelineCard = (item) => {
  const date = escapeTimelineText(item.date);
  const localizedText = getLocalizedTimelineValue(item.text);
  const localizedLabel = getLocalizedTimelineValue(item.label);
  const text = escapeTimelineText(localizedText);
  const isXPost = item.type === "x";
  const content = `
    <time class="timeline-date" datetime="${date}">${date}</time>
    <p class="timeline-text">${text}</p>
  `;

  if (item.href) {
    return `
      <article class="timeline-card${getTimelineCardKindClass(item)}">
        <a class="timeline-card-link" href="${escapeTimelineText(item.href)}" aria-label="${escapeTimelineText(localizedLabel || localizedText || item.date)}"${getTimelineLinkAttrs(item.href)}>
          ${isXPost ? createXTimelineContent(item, date, localizedText) : `${content}${getTimelineIndicator(item.href)}`}
        </a>
      </article>
    `;
  }

  return `
    <article class="timeline-card">
      <div class="timeline-card-content">
        ${content}
      </div>
    </article>
  `;
};

const renderTimeline = (items) => {
  if (!timelineList) {
    return;
  }

  timelineList.innerHTML = items.map(createTimelineCard).join("");
};

const loadTimeline = async () => {
  if (!timelineList) {
    return;
  }

  try {
    const response = await fetch(timelineDataUrl);

    if (!response.ok) {
      throw new Error("Timeline data not found");
    }

    renderTimeline(await response.json());
  } catch (error) {
    timelineList.innerHTML = "";
  }
};

loadTimeline();

window.addEventListener("i18n:change", () => {
  loadTimeline();
});
