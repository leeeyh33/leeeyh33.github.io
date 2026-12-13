// Drop-down menu panel, in-page smooth scrolling and the shared "back" button.

let drawer = null;
let drawerToggle = null;
let drawerOverlay = null;

export const openDrawer = () => {
  if (!drawer || !drawerToggle || !drawerOverlay) {
    return;
  }

  drawer.removeAttribute("hidden");
  drawerOverlay.removeAttribute("hidden");
  void drawer.offsetHeight; // paint the closed state first so the panel slides down
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  drawerOverlay.classList.add("open");
  drawerToggle.setAttribute("aria-expanded", "true");
  document.body.classList.add("site-drawer-open");
};

export const closeDrawer = () => {
  if (!drawer || !drawerToggle || !drawerOverlay) {
    return;
  }

  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  drawerOverlay.classList.remove("open");
  drawerToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("site-drawer-open");

  // Wait for the slide-up transition before hiding the elements completely.
  window.setTimeout(() => {
    if (!drawer.classList.contains("open")) {
      drawer.setAttribute("hidden", "");
      drawerOverlay.setAttribute("hidden", "");
    }
  }, 340);
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const handleNavLinkClick = (event) => {
  const link = event.currentTarget;
  const targetId = link.getAttribute("href");

  // Links to other pages: just close the drawer and let the browser navigate.
  if (!targetId || !targetId.startsWith("#")) {
    closeDrawer();
    return;
  }

  if (targetId === "#home") {
    event.preventDefault();
    scrollToTop();
    closeDrawer();
    return;
  }

  const targetElement = document.querySelector(targetId);

  if (!targetElement) {
    return;
  }

  event.preventDefault();
  targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
  closeDrawer();
};

// Call after mountLayout(): it looks up the elements that layout.js renders.
export const initNavigation = () => {
  drawer = document.querySelector("#site-drawer");
  drawerToggle = document.querySelector(".site-menu-toggle");
  drawerOverlay = document.querySelector(".site-drawer-overlay");

  drawerToggle?.addEventListener("click", () => {
    if (drawer?.classList.contains("open")) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  document.querySelector(".site-drawer-close")?.addEventListener("click", closeDrawer);
  drawerOverlay?.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeDrawer();
    }
  });

  document
    .querySelectorAll(".site-navbar-brand, .site-drawer-brand, .site-drawer-link")
    .forEach((link) => link.addEventListener("click", handleNavLinkClick));

  // The footer home icon on the home page only scrolls back up.
  document.querySelectorAll('.footer-link-icon-only[href="#home"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      scrollToTop();
    });
  });

  // Browsers restore pages from the back/forward cache with the drawer state intact.
  window.addEventListener("pageshow", closeDrawer);

  // The logo on an inner page returns to the home page where you left it, when you came from there:
  // going back in history lets the browser (and home.js) restore the scroll position.
  document.addEventListener("click", (event) => {
    const brand = event.target.closest(".site-navbar-brand, .site-drawer-brand");

    if (!brand || event.metaKey || event.ctrlKey || event.shiftKey || window.history.length <= 1) {
      return;
    }

    const isHomePath = (path) => path === "/" || /\/index\.html$/.test(path);

    if (isHomePath(window.location.pathname) || !document.referrer) {
      return;
    }

    try {
      const referrer = new URL(document.referrer);

      if (referrer.origin === window.location.origin && isHomePath(referrer.pathname)) {
        event.preventDefault();
        window.history.back();
      }
    } catch (error) {
      // fall back to the normal link
    }
  });

  // The round "back" button on Notes / Lab / Post pages goes back in history when it can.
  document.addEventListener("click", (event) => {
    const backButton = event.target.closest(".page-back-button");

    if (!backButton || window.history.length <= 1) {
      return;
    }

    event.preventDefault();
    window.history.back();
  });
};
