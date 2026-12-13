// Everything every page needs: shared layout, translations, navigation, language buttons.

import { initLanguageSwitcher } from "../components/language.js";
import { mountLayout } from "../components/layout.js";
import { initNavigation } from "../components/navigation.js";
import { initI18n, t } from "./i18n.js";

// Tab title while the page is in the background: it changes the longer you stay away,
// then greets you for a moment when you come back.
// Titles are functions so the words follow the current language (the faces stay the same).
const AWAY_STAGES = [
  { after: 0, title: () => "૮ • ﻌ • ა" },
  { after: 10000, title: () => `૮ ˶ ﻌ ˵ ა ${t("awayTitle.where")}` },
  { after: 60000, title: () => "૮ – ﻌ – ა ᶻᶻᶻ" },
];
const welcomeTitle = () => `૮ ˶ᵔ ᵕ ᵔ˶ ა ${t("awayTitle.welcome")}`;
const WELCOME_MS = 2500;

const initAwayTitle = () => {
  let savedTitle = document.title;
  let timers = [];

  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  document.addEventListener("visibilitychange", () => {
    clearTimers();

    if (document.hidden) {
      savedTitle = document.title; // read it now so a language switch is respected

      AWAY_STAGES.forEach(({ after, title }) => {
        if (after === 0) {
          document.title = title();
        } else {
          timers.push(setTimeout(() => { document.title = title(); }, after));
        }
      });

      return;
    }

    document.title = welcomeTitle();
    timers.push(setTimeout(() => { document.title = savedTitle; }, WELCOME_MS));
  });
};

export const bootPage = ({ isHome = false } = {}) => {
  mountLayout({ isHome });

  const ready = initI18n();

  initNavigation();
  initLanguageSwitcher();
  initAwayTitle();

  return ready;
};
