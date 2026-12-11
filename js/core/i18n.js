// Locale loading and translation helpers.
// Nothing runs on import: call initI18n() once per page (see core/boot.js).

import { loadLocaleFonts } from "./fonts.js";

const STORAGE_KEY = "site-locale";
const DEFAULT_LOCALE = "en";
const SUPPORTED_LOCALES = new Set(["zh", "en", "ja", "ko"]);

let messages = {};
let currentLocale = DEFAULT_LOCALE;
let readyPromise = Promise.resolve();

const getValue = (object, key) => {
  return key.split(".").reduce((current, part) => {
    if (current && typeof current === "object" && part in current) {
      return current[part];
    }

    return undefined;
  }, object);
};

const interpolate = (template, params) => {
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    return key in params ? String(params[key]) : `{${key}}`;
  });
};

export const t = (key, params = {}) => {
  const template = getValue(messages, key);

  if (typeof template !== "string") {
    return key;
  }

  return interpolate(template, params);
};

export const getLocale = () => currentLocale;

export const applyTranslations = (root = document) => {
  root.querySelectorAll("[data-i18n]").forEach((element) => {
    const translated = t(element.dataset.i18n);

    if (translated !== element.dataset.i18n) {
      element.textContent = translated;
    }
  });

  root.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    const translated = t(element.dataset.i18nAriaLabel);

    if (translated !== element.dataset.i18nAriaLabel) {
      element.setAttribute("aria-label", translated);
    }
  });

  root.querySelectorAll("[data-i18n-title]").forEach((element) => {
    const translated = t(element.dataset.i18nTitle);

    if (translated !== element.dataset.i18nTitle) {
      element.setAttribute("title", translated);
    }
  });

  root.querySelectorAll(".site-drawer-language-option[data-lang]").forEach((element) => {
    element.setAttribute("aria-pressed", String(element.dataset.lang === currentLocale));
  });
};

const loadMessages = async (locale) => {
  // "no-cache" = always revalidate, so a fresh deploy is never shadowed by a stale locale file.
  const response = await fetch(`./locales/${locale}.json`, { cache: "no-cache" });

  if (!response.ok) {
    throw new Error(`Unable to load locale file: ${locale}`);
  }

  return response.json();
};

export const setLocale = async (locale) => {
  const nextLocale = SUPPORTED_LOCALES.has(locale) ? locale : DEFAULT_LOCALE;

  messages = await loadMessages(nextLocale);
  currentLocale = nextLocale;
  localStorage.setItem(STORAGE_KEY, nextLocale);
  document.documentElement.lang = nextLocale === "zh" ? "zh-Hant" : nextLocale;
  loadLocaleFonts(nextLocale);
  applyTranslations();
  window.dispatchEvent(new CustomEvent("i18n:change", { detail: { locale: nextLocale } }));
};

export const onLocaleChange = (callback) => {
  window.addEventListener("i18n:change", callback);
};

export const whenI18nReady = () => readyPromise;

export const initI18n = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  const initial = saved && SUPPORTED_LOCALES.has(saved) ? saved : DEFAULT_LOCALE;

  readyPromise = setLocale(initial).catch(() => {
    currentLocale = DEFAULT_LOCALE;
    document.documentElement.lang = "zh-Hant";
  });

  return readyPromise;
};
