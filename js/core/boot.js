// Everything every page needs: shared layout, translations, navigation, language buttons.

import { initLanguageSwitcher } from "../components/language.js";
import { mountLayout } from "../components/layout.js";
import { initNavigation } from "../components/navigation.js";
import { initI18n } from "./i18n.js";

export const bootPage = ({ isHome = false } = {}) => {
  mountLayout({ isHome });

  const ready = initI18n();

  initNavigation();
  initLanguageSwitcher();

  return ready;
};
