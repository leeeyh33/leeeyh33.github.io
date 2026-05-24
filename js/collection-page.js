window.createCollectionPage = ({
  dataUrl,
  headingKey,
  stateKey,
  gridSelector = "#notes-grid",
  tabsSelector = ".notes-tab",
}) => {
  const grid = document.querySelector(gridSelector);
  const tabs = document.querySelectorAll(tabsSelector);
  const i18nReady = window.i18nReady || Promise.resolve();
  let sortedPosts = [];
  let currentCategory = "all";

  const getLocale = () => (typeof window.getLocale === "function" ? window.getLocale() : "zh");

  const formatPostDate = (dateString) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    return window.t("notesPage.publishedOn", { year, month, day });
  };

  const resolveCoverPath = (cover) => {
    if (cover === "./cat.png") {
      return "./assets/images/cat.png";
    }

    if (/^(?:https?:)?\/\//.test(cover) || cover.startsWith("data:")) {
      return cover;
    }

    return cover.startsWith("/") ? `.${cover}` : cover;
  };

  const getLocalizedTitle = (post) => {
    if (post.title && typeof post.title === "object") {
      const locale = getLocale();
      return post.title[locale] || post.title[post.originalLocale] || Object.values(post.title)[0] || "";
    }

    return post.title || "";
  };

  const createCard = (post) => {
    const localizedTitle = getLocalizedTitle(post);

    return `
      <article class="note-card">
        <a class="note-card-link" href="./post.html?slug=${post.slug}">
          <div class="note-card-preview">
            <div class="note-paper">
              <img src="${resolveCoverPath(post.cover)}" alt="${window.t("notesPage.coverAlt", { title: localizedTitle })}" class="note-paper-image">
            </div>
          </div>
          <h2 class="note-card-title">${localizedTitle}</h2>
          <p class="note-card-meta">${formatPostDate(post.date)}</p>
        </a>
      </article>
    `;
  };

  const savePageState = () => {
    sessionStorage.setItem(stateKey, JSON.stringify({
      category: currentCategory,
      scrollY: window.scrollY,
    }));
  };

  const applyActiveTab = (category) => {
    tabs.forEach((item) => {
      item.classList.toggle("active", item.dataset.category === category);
    });
  };

  const renderPosts = (category = "all") => {
    if (!grid) {
      return;
    }

    currentCategory = category;

    const filteredPosts = sortedPosts.filter((post) => {
      return category === "all" ? true : post.category === category;
    });

    const cardsMarkup = filteredPosts.map(createCard).join("");

    grid.innerHTML = `
      <h1 class="sr-only" id="notes-page-title">${window.t(headingKey)}</h1>
      ${cardsMarkup}
    `;
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const category = tab.dataset.category || "all";

      applyActiveTab(category);
      renderPosts(category);
    });
  });

  if (grid) {
    grid.addEventListener("click", (event) => {
      const cardLink = event.target.closest(".note-card-link");

      if (!cardLink) {
        return;
      }

      savePageState();
    });
  }

  const loadPosts = async () => {
    await i18nReady;

    const response = await fetch(dataUrl);
    const posts = await response.json();

    sortedPosts = [...posts].sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    const savedState = sessionStorage.getItem(stateKey);

    if (!savedState) {
      applyActiveTab("all");
      renderPosts("all");
      return;
    }

    try {
      const { category = "all", scrollY = 0 } = JSON.parse(savedState);

      applyActiveTab(category);
      renderPosts(category);

      requestAnimationFrame(() => {
        window.scrollTo(0, scrollY);
        sessionStorage.removeItem(stateKey);
      });
    } catch (error) {
      sessionStorage.removeItem(stateKey);
      applyActiveTab("all");
      renderPosts("all");
    }
  };

  loadPosts();

  window.addEventListener("i18n:change", () => {
    if (!sortedPosts.length) {
      return;
    }

    applyActiveTab(currentCategory);
    renderPosts(currentCategory);
  });
};
