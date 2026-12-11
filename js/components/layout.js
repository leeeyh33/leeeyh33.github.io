// Shared page chrome: top navbar, side drawer and footer.
// Every page only contains its own <main>; this module renders the rest around it.

const renderHeader = (homeHref) => `
<header class="site-navbar">
  <a href="${homeHref}" class="site-navbar-brand" aria-label="cat3lee home">
    <img src="assets/images/logo-puppy.png" alt="cat3lee" class="site-navbar-logo">
  </a>
  <button class="site-menu-toggle" type="button" aria-controls="site-drawer" aria-expanded="false" data-i18n-aria-label="menu.openMenu" aria-label="打開選單">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M1 3h22M1 12h22M1 21h22" />
    </svg>
  </button>
</header>

<div class="site-drawer-overlay" hidden></div>
<aside class="site-drawer" id="site-drawer" aria-hidden="true" hidden data-i18n-aria-label="menu.siteMenu" aria-label="站點選單">
  <div class="site-drawer-header">
    <a href="${homeHref}" class="site-drawer-brand" aria-label="cat3lee home">
      <img src="assets/images/logo-puppy.png" alt="cat3lee" class="site-drawer-logo">
    </a>
    <button class="site-drawer-close" type="button" data-i18n-aria-label="menu.closeMenu" aria-label="關閉選單">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M1 1l22 22M23 1 1 23" />
      </svg>
    </button>
  </div>

  <div class="site-drawer-body">
    <nav class="site-drawer-nav" data-i18n-aria-label="menu.mainNavigation" aria-label="主導航">
      <a href="${homeHref}" class="site-drawer-link">
        <strong data-i18n="nav.home">Home</strong>
        <small data-i18n="navSub.home">首頁</small>
      </a>
      <a href="lab.html" class="site-drawer-link">
        <strong data-i18n="nav.lab">Lab</strong>
        <small data-i18n="navSub.lab">實驗室</small>
      </a>
      <a href="notes.html" class="site-drawer-link">
        <strong data-i18n="nav.notes">Notes</strong>
        <small data-i18n="navSub.notes">筆記</small>
      </a>
      <a href="#contact" class="site-drawer-link">
        <strong data-i18n="nav.contact">Contact me</strong>
        <small data-i18n="navSub.contact">聯絡我</small>
      </a>
    </nav>

    <div class="site-drawer-extras">
      <section class="site-drawer-group">
        <p class="site-drawer-label" data-i18n="menu.language">LANGUAGE</p>
        <div class="site-drawer-languages" data-i18n-aria-label="language.switcher" aria-label="語言切換">
          <button class="site-drawer-language-option" type="button" data-lang="zh">中文</button>
          <button class="site-drawer-language-option" type="button" data-lang="en">English</button>
          <button class="site-drawer-language-option" type="button" data-lang="ja">日本語</button>
          <button class="site-drawer-language-option" type="button" data-lang="ko">한국어</button>
        </div>
      </section>
      <section class="site-drawer-group">
        <p class="site-drawer-label" data-i18n="menu.elsewhere">ELSEWHERE</p>
        <div class="site-drawer-socials">
          <a href="https://github.com/leeeyh33" target="_blank" rel="noreferrer"><svg role="img" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path></svg>GitHub</a>
          <a href="https://x.com/Leexmcjz" target="_blank" rel="noreferrer"><svg role="img" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"></path></svg>X</a>
        </div>
      </section>
    </div>
  </div>
</aside>
`;

const renderFooter = (homeHref) => `
<footer class="site-footer" id="contact" data-i18n-aria-label="footer.navigation" aria-label="頁尾導航">
  <div class="footer-inner">
    <a href="${homeHref}" class="footer-link footer-link-icon-only" data-i18n-aria-label="nav.home" aria-label="首頁">
      <svg xmlns="http://www.w3.org/2000/svg" class="footer-home-icon" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    </a>
    <a href="lab.html" class="footer-link" data-i18n="nav.lab">實驗室</a>
    <a href="notes.html" class="footer-link" data-i18n="nav.notes">筆記</a>
  </div>
  <ul class="footer-socials" aria-label="Social links">
    <li class="footer-social github">
      <a href="https://github.com/leeeyh33" class="footer-social-link" aria-label="GitHub" target="_blank" rel="noreferrer">
        <span class="footer-social-tooltip">GitHub</span>
        <svg role="img" viewBox="0 0 24 24" height="1.2em" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path>
        </svg>
      </a>
    </li>
    <li class="footer-social x">
      <a href="https://x.com/Leexmcjz" class="footer-social-link" aria-label="X" target="_blank" rel="noreferrer">
        <span class="footer-social-tooltip">X</span>
        <svg role="img" viewBox="0 0 24 24" height="1.2em" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"></path>
        </svg>
      </a>
    </li>
  </ul>
</footer>
`;

// isHome: on the home page "Home" scrolls to the top (#home); elsewhere it links to index.html.
export const mountLayout = ({ isHome = false } = {}) => {
  const main = document.querySelector("main");

  if (!main) {
    return;
  }

  const homeHref = isHome ? "#home" : "index.html";

  main.insertAdjacentHTML("beforebegin", renderHeader(homeHref));
  main.insertAdjacentHTML("afterend", renderFooter(homeHref));
};
