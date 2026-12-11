// =========================
// 1. 抓到要操作的元素
// =========================

const pillMenu = document.querySelector(".pill-menu");
const pillMenuHeader = document.querySelector(".pill-menu-header");
const pillMenuLinks = document.querySelectorAll(".pill-menu-item");
const languageMenu = document.querySelector(".language-menu");
const languageMenuHeader = document.querySelector(".language-menu-header");
const languageMenuOptions = document.querySelectorAll(".language-menu-option[data-lang]");
const siteMenuToggle = document.querySelector(".site-menu-toggle");
const siteDrawer = document.querySelector("#site-drawer");
const siteDrawerOverlay = document.querySelector(".site-drawer-overlay");
const siteDrawerClose = document.querySelector(".site-drawer-close");
const siteDrawerLinks = document.querySelectorAll(".site-drawer-link");
const navbarLinks = document.querySelectorAll(".site-navbar-link, .site-navbar-brand, .site-drawer-link");
const navigationLinks = [...pillMenuLinks, ...navbarLinks];
const footerHomeLinks = document.querySelectorAll('.footer-link-icon-only[href="#home"]');
const introReadIn = document.querySelector(".intro-read-in");
const introReadInLinksWrap = document.querySelector(".intro-read-in-links");
const introReadInLinks = document.querySelectorAll(".intro-read-in-link[data-lang]");
const homeLabHighlight = document.querySelector("#home-lab-highlight");
const homeNotesHighlight = document.querySelector("#home-notes-highlight");
const contentUtils = window.siteContentUtils;
const homeLabProjects = [];
let closeTimerId = null;
let closeCleanupTimerId = null;
let languageCloseTimerId = null;
let languageCloseCleanupTimerId = null;
let homeNotesPosts = [];

const openSiteDrawer = () => {
  if (!siteDrawer || !siteMenuToggle || !siteDrawerOverlay) {
    return;
  }

  siteDrawer.classList.add("open");
  siteDrawer.removeAttribute("hidden");
  siteDrawer.setAttribute("aria-hidden", "false");
  siteDrawerOverlay.classList.add("open");
  siteDrawerOverlay.removeAttribute("hidden");
  siteMenuToggle.setAttribute("aria-expanded", "true");
  document.body.classList.add("site-drawer-open");
};

const closeSiteDrawer = () => {
  if (!siteDrawer || !siteMenuToggle || !siteDrawerOverlay) {
    return;
  }

  siteDrawer.classList.remove("open");
  siteDrawer.setAttribute("aria-hidden", "true");
  siteDrawerOverlay.classList.remove("open");
  siteMenuToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("site-drawer-open");

  window.setTimeout(() => {
    if (!siteDrawer.classList.contains("open")) {
      siteDrawer.setAttribute("hidden", "");
      siteDrawerOverlay.setAttribute("hidden", "");
    }
  }, 240);
};

const readCssTimeMs = (element, variableName) => {
  const rawValue = getComputedStyle(element).getPropertyValue(variableName).trim();

  if (rawValue.endsWith("ms")) {
    return Number.parseFloat(rawValue);
  }

  if (rawValue.endsWith("s")) {
    return Number.parseFloat(rawValue) * 1000;
  }

  return 0;
};

const closePillMenuImmediately = () => {
  if (!pillMenu) {
    return;
  }

  pillMenu.classList.remove("open", "closing");
  pillMenu.setAttribute("aria-expanded", "false");

  if (pillMenuHeader) {
    pillMenuHeader.setAttribute("aria-expanded", "false");
  }

  if (closeTimerId) {
    window.clearTimeout(closeTimerId);
    closeTimerId = null;
  }

  if (closeCleanupTimerId) {
    window.clearTimeout(closeCleanupTimerId);
    closeCleanupTimerId = null;
  }
};

const clearLanguageMenuTimers = () => {
  if (languageCloseTimerId) {
    window.clearTimeout(languageCloseTimerId);
    languageCloseTimerId = null;
  }

  if (languageCloseCleanupTimerId) {
    window.clearTimeout(languageCloseCleanupTimerId);
    languageCloseCleanupTimerId = null;
  }
};

const closeLanguageMenuImmediately = () => {
  if (!languageMenu) {
    return;
  }

  languageMenu.classList.remove("open", "closing");
  languageMenu.setAttribute("aria-expanded", "false");
  languageMenuHeader?.setAttribute("aria-expanded", "false");
  clearLanguageMenuTimers();
};

const closeLanguageMenuWithAnimation = () => {
  if (!languageMenu || !languageMenu.classList.contains("open")) {
    return;
  }

  const menuCloseDelayMs = readCssTimeMs(languageMenu, "--menu-close-delay");
  const menuPanelExpandDurationMs = readCssTimeMs(languageMenu, "--menu-panel-expand-duration");
  const languageCloseHideMs = readCssTimeMs(languageMenu, "--language-close-hide-delay");

  clearLanguageMenuTimers();
  languageMenu.classList.add("closing");
  languageMenu.setAttribute("aria-expanded", "false");
  languageMenuHeader?.setAttribute("aria-expanded", "false");

  languageCloseTimerId = window.setTimeout(() => {
    languageMenu.classList.remove("open");
    languageCloseTimerId = null;
  }, menuCloseDelayMs);

  languageCloseCleanupTimerId = window.setTimeout(() => {
    languageMenu.classList.remove("open");
    languageMenu.classList.remove("closing");
    languageCloseCleanupTimerId = null;
  }, Math.min(
    menuCloseDelayMs + menuPanelExpandDurationMs,
    languageCloseHideMs + 20
  ));
};

const syncIntroReadIn = () => {
  if (!introReadIn || !introReadInLinksWrap || typeof window.getLocale !== "function") {
    return;
  }

  const locale = window.getLocale();
  const labels = {
    en: typeof window.t === "function" ? window.t("language.options.en") : "EN",
    zh: typeof window.t === "function" ? window.t("language.options.zh") : "中文",
    ja: typeof window.t === "function" ? window.t("language.options.jp") : "日本語",
  };

  introReadInLinks.forEach((link) => {
    const linkLocale = link.dataset.lang;
    link.textContent = labels[linkLocale] || linkLocale;
    link.hidden = linkLocale === locale;
  });

  introReadInLinksWrap.querySelectorAll(".intro-read-in-separator").forEach((separator) => {
    separator.remove();
  });

  const visibleLinks = Array.from(introReadInLinks).filter((link) => !link.hidden);
  visibleLinks.forEach((link, index) => {
    if (index === 0) {
      return;
    }

    const separator = document.createElement("span");
    separator.className = "intro-read-in-separator";
    separator.textContent = "/";
    introReadInLinksWrap.insertBefore(separator, link);
  });
};

const getLocalizedObjectText = (value) => {
  if (value && typeof value === "object") {
    const locale = typeof window.getLocale === "function" ? window.getLocale() : "zh";
    return value[locale] || value.zh || value.en || Object.values(value)[0] || "";
  }

  return value || "";
};

const renderHomeLabHighlights = () => {
  if (!homeLabHighlight) {
    return;
  }

  if (homeLabProjects.length === 0) {
    homeLabHighlight.innerHTML = `<div class="section-placeholder">${typeof window.t === "function" ? window.t("home.sections.lab.placeholder") : ""}</div>`;
    return;
  }

  const projects = [...homeLabProjects].sort((a, b) => {
    const orderA = typeof a.highlightOrder === "number" ? a.highlightOrder : Number.MAX_SAFE_INTEGER;
    const orderB = typeof b.highlightOrder === "number" ? b.highlightOrder : Number.MAX_SAFE_INTEGER;

    if (orderA !== orderB) {
      return orderA - orderB;
    }

    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  homeLabHighlight.innerHTML = projects.map((project) => {
    const title = getLocalizedObjectText(project.title);
    const description = getLocalizedObjectText(project.description);
    const coverPath = contentUtils.resolveAssetPath(project.cover);
    const status = project.status || "active";

    return `
      <article class="home-lab-card">
        <a class="home-lab-card-link" href="lab.html">
          <div class="home-lab-cover">
            <img src="${coverPath}" alt="${title}" class="home-lab-image">
          </div>
          <h3 class="home-lab-title">${title}</h3>
          <p class="home-lab-description">${description}</p>
          <div class="home-lab-meta">
            <time datetime="${project.date}">${contentUtils.formatDisplayDate(project.date)}</time>
            <strong class="home-lab-status home-lab-status-${status}">${status}</strong>
          </div>
        </a>
      </article>
    `;
  }).join("");
};

const loadHomeLabProjects = async () => {
  if (!homeLabHighlight) {
    return;
  }

  try {
    const response = await fetch("./data/lab.json");

    if (!response.ok) {
      throw new Error("Failed to load lab projects");
    }

    homeLabProjects.splice(0, homeLabProjects.length, ...await response.json());
    renderHomeLabHighlights();
  } catch (error) {
    homeLabProjects.splice(0, homeLabProjects.length);
    renderHomeLabHighlights();
  }
};

const renderHomeHighlights = () => {
  if (!homeNotesHighlight) {
    return;
  }

  const posts = [...homeNotesPosts]
    .sort((a, b) => {
      const orderA = typeof a.highlightOrder === "number" ? a.highlightOrder : Number.MAX_SAFE_INTEGER;
      const orderB = typeof b.highlightOrder === "number" ? b.highlightOrder : Number.MAX_SAFE_INTEGER;

      if (orderA !== orderB) {
        return orderA - orderB;
      }

      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

  if (!posts.length) {
    homeNotesHighlight.innerHTML = `<div class="section-placeholder">${typeof window.t === "function" ? window.t("home.sections.notes.placeholder") : ""}</div>`;
    return;
  }

  const cards = posts.map((post, index) => {
    const localizedTitle = contentUtils.getLocalizedTitle(post);
    const coverPath = contentUtils.resolveAssetPath(post.cover);
    const categoryLabel = contentUtils.getLocalizedCategoryLabel(post);
    const categoryKey = String(post.category || "diary").toLowerCase();
    const href = post.isPlaceholder ? "notes.html" : `./post.html?slug=${post.slug}`;
    const rotation = [-1.4, 0.5, -0.8, 1.1, -0.5, 0.8][index % 6];

    return `
      <article class="home-polaroid-card" style="--home-polaroid-rotate: ${rotation}deg;">
        <a class="home-polaroid-link" href="${href}">
          <div class="home-polaroid-photo">
            <img
              src="${coverPath}"
              alt="${typeof window.t === "function" ? window.t("notesPage.coverAlt", { title: localizedTitle }) : localizedTitle}"
              class="home-polaroid-image"
            >
          </div>
          <span class="home-polaroid-category home-polaroid-category-${categoryKey}">${categoryLabel}</span>
          <h3 class="home-polaroid-title">${localizedTitle}</h3>
          <p class="home-polaroid-date">${contentUtils.formatDisplayDate(post.date)}</p>
        </a>
      </article>
    `;
  }).join("");

  homeNotesHighlight.innerHTML = `
    <div class="home-polaroid-rail" tabindex="0">
      ${cards}
    </div>
  `;
};

const loadHomeHighlights = async () => {
  if (!homeNotesHighlight) {
    return;
  }

  try {
    const response = await fetch("./data/notes.json");

    if (!response.ok) {
      throw new Error("Failed to load notes");
    }

    homeNotesPosts = await response.json();
    renderHomeHighlights();
  } catch (error) {
    homeNotesPosts = [];
    renderHomeHighlights();
  }
};



// =========================
// 2. 點擊 header 時切換 open 狀態
// =========================

if (siteMenuToggle) {
  siteMenuToggle.addEventListener("click", () => {
    if (siteDrawer?.classList.contains("open")) {
      closeSiteDrawer();
      return;
    }

    openSiteDrawer();
  });
}

if (siteDrawerClose) {
  siteDrawerClose.addEventListener("click", closeSiteDrawer);
}

if (siteDrawerOverlay) {
  siteDrawerOverlay.addEventListener("click", closeSiteDrawer);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeSiteDrawer();
  }
});

if (pillMenu && pillMenuHeader) {
  pillMenuHeader.addEventListener("click", () => {
    const isOpen = pillMenu.classList.contains("open");
    const isClosing = pillMenu.classList.contains("closing");
    const menuCloseDelayMs = readCssTimeMs(pillMenu, "--menu-close-delay");
    const menuPanelExpandDurationMs = readCssTimeMs(pillMenu, "--menu-panel-expand-duration");
    const menuCloseBounceDurationMs = readCssTimeMs(pillMenu, "--menu-close-bounce-duration");

    if (closeTimerId) {
      window.clearTimeout(closeTimerId);
      closeTimerId = null;
    }

    if (closeCleanupTimerId) {
      window.clearTimeout(closeCleanupTimerId);
      closeCleanupTimerId = null;
    }

    if (isOpen && !isClosing) {
      pillMenu.classList.add("closing");
      pillMenu.setAttribute("aria-expanded", "false");
      pillMenuHeader.setAttribute("aria-expanded", "false");

      closeTimerId = window.setTimeout(() => {
        pillMenu.classList.remove("open");
        closeTimerId = null;
      }, menuCloseDelayMs);

      closeCleanupTimerId = window.setTimeout(() => {
        pillMenu.classList.remove("closing");
        closeCleanupTimerId = null;
      }, menuCloseDelayMs + menuPanelExpandDurationMs + menuCloseBounceDurationMs);

      return;
    }

    pillMenu.classList.remove("closing");
    pillMenu.classList.add("open");

    pillMenu.setAttribute("aria-expanded", "true");
    pillMenuHeader.setAttribute("aria-expanded", "true");
  });
}

if (languageMenu && languageMenuHeader) {
  languageMenuHeader.addEventListener("click", () => {
    const isOpen = languageMenu.classList.contains("open");
    const isClosing = languageMenu.classList.contains("closing");

    if (isOpen && !isClosing) {
      closeLanguageMenuWithAnimation();
      return;
    }

    clearLanguageMenuTimers();
    languageMenu.classList.remove("closing");
    languageMenu.classList.add("open");
    languageMenu.setAttribute("aria-expanded", "true");
    languageMenuHeader.setAttribute("aria-expanded", "true");
  });

  document.addEventListener("click", (event) => {
    if (!languageMenu.classList.contains("open") || languageMenu.contains(event.target)) {
      return;
    }

    closeLanguageMenuWithAnimation();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }

    closeLanguageMenuWithAnimation();
  });
}

if (languageMenuOptions.length > 0) {
  languageMenuOptions.forEach((button) => {
    button.addEventListener("click", async () => {
      const nextLocale = button.dataset.lang;

      if (!nextLocale || typeof window.setLocale !== "function") {
        return;
      }

      await window.setLocale(nextLocale);
      closeLanguageMenuWithAnimation();
      closeSiteDrawer();
    });
  });
}

if (navigationLinks.length > 0) {
  navigationLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || !targetId.startsWith("#")) {
        closePillMenuImmediately();
        closeSiteDrawer();
        return;
      }

      if (targetId === "#home") {
        event.preventDefault();

        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });

        closeSiteDrawer();

        if (pillMenu?.classList.contains("open")) {
          pillMenu.classList.add("closing");
          pillMenu.setAttribute("aria-expanded", "false");
          pillMenuHeader?.setAttribute("aria-expanded", "false");

          const menuCloseDelayMs = readCssTimeMs(pillMenu, "--menu-close-delay");
          const menuPanelExpandDurationMs = readCssTimeMs(pillMenu, "--menu-panel-expand-duration");
          const menuCloseBounceDurationMs = readCssTimeMs(pillMenu, "--menu-close-bounce-duration");

          if (closeTimerId) {
            window.clearTimeout(closeTimerId);
          }

          if (closeCleanupTimerId) {
            window.clearTimeout(closeCleanupTimerId);
          }

          closeTimerId = window.setTimeout(() => {
            pillMenu.classList.remove("open");
            closeTimerId = null;
          }, menuCloseDelayMs);

          closeCleanupTimerId = window.setTimeout(() => {
            pillMenu.classList.remove("closing");
            closeCleanupTimerId = null;
          }, menuCloseDelayMs + menuPanelExpandDurationMs + menuCloseBounceDurationMs);
        }

        return;
      }

      const targetElement = document.querySelector(targetId);

      if (!targetElement) {
        return;
      }

      event.preventDefault();

      targetElement.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      closeSiteDrawer();

      if (pillMenu?.classList.contains("open")) {
        pillMenu.classList.add("closing");
        pillMenu.setAttribute("aria-expanded", "false");
        pillMenuHeader?.setAttribute("aria-expanded", "false");

        const menuCloseDelayMs = readCssTimeMs(pillMenu, "--menu-close-delay");
        const menuPanelExpandDurationMs = readCssTimeMs(pillMenu, "--menu-panel-expand-duration");
        const menuCloseBounceDurationMs = readCssTimeMs(pillMenu, "--menu-close-bounce-duration");

        if (closeTimerId) {
          window.clearTimeout(closeTimerId);
        }

        if (closeCleanupTimerId) {
          window.clearTimeout(closeCleanupTimerId);
        }

        closeTimerId = window.setTimeout(() => {
          pillMenu.classList.remove("open");
          closeTimerId = null;
        }, menuCloseDelayMs);

        closeCleanupTimerId = window.setTimeout(() => {
          pillMenu.classList.remove("closing");
          closeCleanupTimerId = null;
        }, menuCloseDelayMs + menuPanelExpandDurationMs + menuCloseBounceDurationMs);
      }
    });
  });
}

window.addEventListener("pageshow", () => {
  closePillMenuImmediately();
  closeLanguageMenuImmediately();
  closeSiteDrawer();
});

if (introReadIn) {
  if (window.i18nReady && typeof window.i18nReady.then === "function") {
    window.i18nReady.then(() => {
      syncIntroReadIn();
    });
  } else {
    syncIntroReadIn();
  }

  window.addEventListener("i18n:change", syncIntroReadIn);
}

if (introReadInLinks.length > 0) {
  introReadInLinks.forEach((link) => {
    link.addEventListener("click", async (event) => {
      event.preventDefault();

      const nextLocale = link.dataset.lang;

      if (!nextLocale || typeof window.setLocale !== "function") {
        return;
      }

      await window.setLocale(nextLocale);
    });
  });
}

if (homeNotesHighlight) {
  if (window.i18nReady && typeof window.i18nReady.then === "function") {
    window.i18nReady.then(() => {
      loadHomeHighlights();
    });
  } else {
    loadHomeHighlights();
  }

  window.addEventListener("i18n:change", () => {
    renderHomeHighlights();
  });
}

if (homeLabHighlight) {
  if (window.i18nReady && typeof window.i18nReady.then === "function") {
    window.i18nReady.then(() => {
      loadHomeLabProjects();
    });
  } else {
    loadHomeLabProjects();
  }

  window.addEventListener("i18n:change", renderHomeLabHighlights);
}

if (footerHomeLinks.length > 0) {
  footerHomeLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  });
}

document.addEventListener("click", (event) => {
  const pageBackButton = event.target.closest(".page-back-button");

  if (!pageBackButton) {
    return;
  }

  if (window.history.length <= 1) {
    return;
  }

  event.preventDefault();
  window.history.back();
});
