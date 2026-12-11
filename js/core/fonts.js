// Loads the CJK font stylesheet for the active locale only.
// The same logic is inlined in each HTML <head> so the right font starts downloading before first paint.

const SHEETS = { zh: "css/fonts-zh.css", ja: "css/fonts-ja.css", ko: "css/fonts-ko.css" };

export const loadLocaleFonts = (locale) => {
  const href = SHEETS[locale];
  if (!href || document.querySelector(`link[data-locale-font="${locale}"]`)) return;

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.dataset.localeFont = locale;
  document.head.appendChild(link);
};
