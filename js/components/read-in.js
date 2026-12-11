// "Read in 中文 / EN / 日本語 / 한국어" links under the home page intro.

import { getLocale, onLocaleChange, setLocale, t, whenI18nReady } from "../core/i18n.js";

export const initReadIn = () => {
  const container = document.querySelector(".intro-read-in");
  const linksWrap = document.querySelector(".intro-read-in-links");
  const links = document.querySelectorAll(".intro-read-in-link[data-lang]");

  if (!container || !linksWrap) {
    return;
  }

  const sync = () => {
    const locale = getLocale();
    const labels = {
      zh: t("language.options.zh"),
      en: t("language.options.en"),
      ja: t("language.options.jp"),
      ko: t("language.options.ko"),
    };

    // Show the other languages, separated by "/".
    links.forEach((link) => {
      link.textContent = labels[link.dataset.lang] || link.dataset.lang;
      link.hidden = link.dataset.lang === locale;
    });

    linksWrap.querySelectorAll(".intro-read-in-separator").forEach((separator) => separator.remove());

    Array.from(links)
      .filter((link) => !link.hidden)
      .forEach((link, index) => {
        if (index === 0) {
          return;
        }

        const separator = document.createElement("span");
        separator.className = "intro-read-in-separator";
        separator.textContent = "/";
        linksWrap.insertBefore(separator, link);
      });
  };

  links.forEach((link) => {
    link.addEventListener("click", async (event) => {
      event.preventDefault();

      if (link.dataset.lang) {
        await setLocale(link.dataset.lang);
      }
    });
  });

  whenI18nReady().then(sync);
  onLocaleChange(sync);
};
