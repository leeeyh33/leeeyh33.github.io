// Pure helpers for turning content metadata into display text.

import { getLocale, t } from "./i18n.js";

// Metadata can use absolute URLs, data URLs, root-relative paths, or local relative paths.
export const resolveAssetPath = (path) => {
  if (!path) {
    return "";
  }

  if (/^(?:https?:)?\/\//.test(path) || path.startsWith("data:")) {
    return path;
  }

  return path.startsWith("/") ? `.${path}` : path;
};

// Pick the current locale from a { zh, en, ja } object, falling back to the post's original locale.
const pickLocalized = (value, originalLocale) => {
  if (value && typeof value === "object") {
    return value[getLocale()] || value[originalLocale] || Object.values(value)[0] || "";
  }

  return value || "";
};

export const getLocalizedTitle = (item) => pickLocalized(item.title, item.originalLocale);

export const getLocalizedCategoryLabel = (item) => {
  return pickLocalized(item.categoryLabel, item.originalLocale) || item.category || "";
};

// Plain { zh, en, ja } text such as descriptions and timeline text (zh/en fallback, no original locale).
export const getLocalizedText = (value) => {
  if (value && typeof value === "object") {
    return value[getLocale()] || value.zh || value.en || Object.values(value)[0] || "";
  }

  return value || "";
};

const getDateParts = (dateString) => {
  const date = new Date(dateString);

  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  };
};

export const formatDisplayDate = (dateString) => {
  const { year, month, day } = getDateParts(dateString);
  return `${year}/${month}/${day}`;
};

// Collection cards use the localized "published on" string from the UI locale files.
export const formatPublishedDate = (dateString) => {
  return t("notesPage.publishedOn", getDateParts(dateString));
};

export const sortByHighlight = (items) => {
  const orderOf = (item) => (typeof item.highlightOrder === "number" ? item.highlightOrder : Number.MAX_SAFE_INTEGER);

  return [...items].sort((a, b) => {
    return orderOf(a) - orderOf(b) || new Date(b.date).getTime() - new Date(a.date).getTime();
  });
};
