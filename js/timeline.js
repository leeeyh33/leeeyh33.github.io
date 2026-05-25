const timelineList = document.querySelector("#home-timeline-list");
const timelineDataUrl = "./data/timeline.json";

const timelineLinkIcon = `
  <span class="timeline-link-indicator" aria-hidden="true">
    <svg class="timeline-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <path d="M14 2v6h6"></path>
      <path d="M8 13h8"></path>
      <path d="M8 17h5"></path>
    </svg>
  </span>
`;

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

const createTimelineCard = (item) => {
  const date = escapeTimelineText(item.date);
  const localizedText = getLocalizedTimelineValue(item.text);
  const localizedLabel = getLocalizedTimelineValue(item.label);
  const text = escapeTimelineText(localizedText);
  const content = `
    <time class="timeline-date" datetime="${date}">${date}</time>
    <p class="timeline-text">${text}</p>
  `;

  if (item.href) {
    return `
      <article class="timeline-card">
        <a class="timeline-card-link" href="${escapeTimelineText(item.href)}" aria-label="${escapeTimelineText(localizedLabel || localizedText || item.date)}">
          ${content}
          ${timelineLinkIcon}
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
