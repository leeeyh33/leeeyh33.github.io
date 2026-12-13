import { initHomeHighlights } from "../components/home-highlights.js";
import { initReadIn } from "../components/read-in.js";
import { bootPage } from "../core/boot.js";

const SCROLL_KEY = "home-scroll-y";

bootPage({ isHome: true });
initReadIn();

// Remember where you were, so coming back from Projects / Blog lands in the same place.
// The list is rendered by JS, so the browser's own restoration can fire before the page is tall enough.
if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

window.addEventListener("pagehide", () => {
  try {
    sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
  } catch (error) {
    // storage unavailable: skip
  }
});

const restoreScroll = () => {
  const navigation = performance.getEntriesByType?.("navigation")?.[0];

  if (!navigation || !["back_forward", "reload"].includes(navigation.type)) {
    return;
  }

  try {
    const saved = Number(sessionStorage.getItem(SCROLL_KEY));

    if (saved > 0) {
      window.scrollTo(0, saved);
    }
  } catch (error) {
    // storage unavailable: skip
  }
};

Promise.all([initHomeHighlights(), document.fonts ? document.fonts.ready : null])
  .catch(() => {})
  .then(restoreScroll);
