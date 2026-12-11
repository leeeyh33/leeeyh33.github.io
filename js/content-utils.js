window.siteContentUtils = (() => {
  const getLocale = () => (typeof window.getLocale === "function" ? window.getLocale() : "zh");

  // Metadata can use absolute URLs, data URLs, root-relative paths, or local relative paths.
  const resolveAssetPath = (path) => {
    if (!path) {
      return "";
    }

    if (/^(?:https?:)?\/\//.test(path) || path.startsWith("data:")) {
      return path;
    }

    return path.startsWith("/") ? `.${path}` : path;
  };

  const getLocalizedTitle = (item) => {
    if (item.title && typeof item.title === "object") {
      const locale = getLocale();
      return item.title[locale] || item.title[item.originalLocale] || Object.values(item.title)[0] || "";
    }

    return item.title || "";
  };

  const getLocalizedCategoryLabel = (item) => {
    if (item.categoryLabel && typeof item.categoryLabel === "object") {
      const locale = getLocale();
      return item.categoryLabel[locale] || item.categoryLabel[item.originalLocale] || Object.values(item.categoryLabel)[0] || "";
    }

    return item.categoryLabel || item.category || "";
  };

  const formatDateParts = (dateString) => {
    const date = new Date(dateString);

    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  };

  const formatDisplayDate = (dateString) => {
    const { year, month, day } = formatDateParts(dateString);
    return `${year}/${month}/${day}`;
  };

  // Collection cards use the localized "published on" string from the UI locale files.
  const formatLocalizedPublishedDate = (dateString) => {
    const { year, month, day } = formatDateParts(dateString);

    if (typeof window.t === "function") {
      return window.t("notesPage.publishedOn", { year, month, day });
    }

    return `${year}/${month}/${day}`;
  };

  return {
    formatDisplayDate,
    formatLocalizedPublishedDate,
    getLocale,
    getLocalizedCategoryLabel,
    getLocalizedTitle,
    resolveAssetPath,
  };
})();
