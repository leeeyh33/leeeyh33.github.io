// Language buttons inside the drawer.

import { setLocale } from "../core/i18n.js";
import { closeDrawer } from "./navigation.js";

export const initLanguageSwitcher = () => {
  document.querySelectorAll(".site-drawer-language-option[data-lang]").forEach((button) => {
    button.addEventListener("click", async () => {
      const nextLocale = button.dataset.lang;

      if (!nextLocale) {
        return;
      }

      await setLocale(nextLocale);
      closeDrawer();
    });
  });
};
