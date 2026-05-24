const dogWidgetLines = [
  "今天也慢慢來～",
  "先存檔，再發瘋。",
  "還在做，但沒放棄。",
  "喝點水。",
  "等等再努力也可以。",
];

const dogWidgetNormalSvg = `
  <svg class="dog-widget__puppy dog-widget__puppy--normal" viewBox="390 320 570 370" aria-hidden="true" focusable="false">
    <g>
      <path
        class="dog-widget__puppy-body"
        d="M644 344.5c-18.3 2.6-36.5 7.7-48.1 13.5l-6.1 3.2-6.2-3c-10.2-5-13.2-6-21.8-7.3-16.3-2.4-36 .4-50.3 7.1-14 6.6-22.5 13.4-50 39.9-7.7 7.5-12.3 11.5-21.5 19.1-18.8 15.5-24.2 23.3-27.6 39.9-1.5 7.9-1.5 9 0 17 2.9 14.5 10.7 26 22.6 33.3 8.8 5.4 13.7 6.9 24 7.5 9.8.6 18.8-1 25.4-4.2 1.6-.8 3.1-1.3 3.4-1.1.2.3-.1 3.7-.8 7.8-.6 4-1.6 10-2.1 13.3s-.9 13.7-1 23.1c0 14.3.3 18.5 2.1 25.5 4.7 18.4 10.7 29.5 22.5 41.5 22.3 22.6 52.3 33.7 113 41.8 46.5 6.2 112.1 6.2 149.5 0 27.7-4.6 45.8-12.2 59.1-24.6 13.8-12.9 20.8-28.5 23.5-52.6 1.3-11.9 1.3-15.3-.1-31-.9-9.7-2-19.3-2.4-21.2-1.4-5.4-2.3-13-1.6-13 .4 0 2.1 1.1 3.8 2.4 17.2 13.1 42.6 14.7 60.1 3.8 10.4-6.4 19.2-17.5 22.7-28.5 2.1-6.5 2.7-19.5 1.4-27.2-2-11.4-10.9-24-26.2-37-4.4-3.9-15-14.2-23.5-23-24-25-29.8-30.7-36.9-35.7-17.1-12.1-33.5-17.3-54.9-17.1-13 .1-20.8 1.4-29.2 5.1l-4.7 2.1-9.8-4.8c-16.3-8.1-32-12.8-50.3-15.2-13.2-1.7-47-1.9-58-.4"
      />
      <g class="dog-widget__puppy-mark">
        <path d="M560.5 491.1c-1.1.7-2.3 1.7-2.7 2.3-1.3 1.8-.9 7.3.6 8.5 1.8 1.5 14.7 2.9 32.3 3.4 13.1.5 14.5.3 16.8-1.5 3-2.4 3.3-7 .6-9.7-1.6-1.6-4.1-1.9-17.7-2.5-8.7-.3-18.6-.9-21.9-1.1-3.7-.4-6.8-.1-8 .6z" />
        <path d="M703.7 497.7c-2.4.6-4.6 5.3-3.7 7.8 2 5.2 3.1 5.5 27.3 6.2 24.9.7 25.7.5 25.7-5.1 0-6.5-2.5-7.5-21.2-8.1-8.4-.3-17.8-.7-20.8-.9s-6.3-.1-7.3.1z" />
        <path d="M609.2 543.2c-1.6 1.6-1.5 2.9.4 6.8 2.7 5.3 8.9 10.6 13.8 11.9 9.4 2.3 16.6 1.1 24.4-4 2.4-1.6 4.7-2.9 5.1-2.9s2 1.1 3.5 2.5c5.8 5.4 10.4 7 20.1 7 6.8 0 9.8-.5 12.3-1.8 8-4.4 12.8-13.3 8.8-16.6-1.8-1.5-4.3-.1-7.1 4.2-4.5 6.7-14 8.6-23 4.3-5.6-2.6-7.6-4.6-9.5-9.4-1-2.7-1.7-3.2-4.6-3.2-2.8 0-3.6.6-5.5 4-3.4 6.1-7.2 8-15.6 8-8.2 0-12.6-2.3-15.8-8.3-2.1-3.8-5-4.8-7.3-2.5z" />
      </g>
    </g>
  </svg>
`;

const dogWidgetActiveSvg = `
  <svg class="dog-widget__puppy dog-widget__puppy--active" viewBox="330 250 560 370" aria-hidden="true" focusable="false">
    <g>
      <path
        class="dog-widget__puppy-body"
        d="M583.5 268c-8.8 1-19.1 2.8-23 4-7.6 2.3-24.8 8.3-27.1 9.5s-3.2 1-9.2-2c-8.5-4.2-10.4-5-17.4-6.9-6.7-1.9-29.4-2.2-36.5-.5-7 1.7-18.6 5.1-20.3 6-.8.4-4.6 2.2-8.5 4-6.9 3.2-24.1 14-28 17.6-20.6 19-38.7 35.1-43 38.3-23.6 17.4-32.5 41.3-24.4 65.2 5.3 15.4 15.8 25.5 32.6 31.5 6 2.1 24.6 2.4 28.2.4 3.2-1.8 4.2-.4 3.1 4.4-2.6 12.1-3.2 16.2-4 28.3-4.6 63.2 25 100.4 93.5 117.6 25.7 6.5 53.5 10.5 89.5 13.1 42.2 3 90.3.6 120.5-5.9 25.4-5.5 46.2-18.4 56.7-35.1 10.7-17.2 14.9-42.3 12.3-73.5-1.3-15.1-3.9-33.3-5.1-35.2-.3-.4-.2-1.3.1-1.8.4-.6 3.2 1.3 6.5 4.3 13.7 12.4 32.7 17.4 49.4 13.1 6.5-1.7 15.6-6.1 15.6-7.6 0-.5.4-.7.9-.4 1.6 1 13.1-10.5 16.5-16.7 4.8-8.7 6.6-15.6 6.6-25.6 0-12.5-3.6-23.8-10.4-33.1-1.5-1.9-8.9-9.8-16.4-17.5-7.6-7.7-19.7-21-26.7-29.5-17.9-21.4-27-30.5-37-36.6-13.1-8-27.4-11.8-44.5-11.8-11.1 0-18.2 1.2-26.7 4.7-4.8 1.9-5.4 1.9-7 .5-5.3-4.6-30.3-14.9-44.3-18.2-18.7-4.4-54.7-6.7-72.5-4.6"
      />
      <g class="dog-widget__puppy-mark">
        <path d="M475.8 406c-1.2.8-1.8 2.4-1.8 5 0 5.7 2.2 6.7 17 8.1 6.9.6 16.3 1.4 21 1.9 10.1.9 13.3-.5 13.8-5.9.5-4.8-2-7.1-7.7-7.1-2.5 0-6.4-.4-8.6-.9-6.7-1.5-31.8-2.3-33.7-1.1" />
        <path d="M617.8 419c-2 1.5-2.8 3.1-2.8 5.2 0 4.5 3.2 6.8 9.4 6.8 2.8 0 7.8.5 11.1 1s11.5 1.3 18.3 1.6c10.9.6 12.4.5 14.2-1.1 3-2.7 2.7-7.8-.6-10.4-2.1-1.6-4.1-2.1-8.9-2.1-3.4 0-8.4-.4-11.1-.9s-9.8-1.2-15.9-1.6c-10.3-.6-11.2-.6-13.7 1.5" />
        <path d="M520 459.5c-1 1.2-1 2.4 0 5.9 1.5 5.6 6 10.2 12.9 13.4 8.8 4.1 21.2 2.4 30.3-4 1.3-1 2.4-.4 6.5 3.3 10.7 9.5 26.5 10.4 37.1 1.9 4-3.2 7-9.5 5.5-11.8-2-3.3-5.1-2.6-9.6 2.3-4.7 5.2-9.4 6.9-16.2 5.8-7.3-1.1-16.5-8.7-16.5-13.6 0-.9-1.3-1.8-3.2-2.2-2.8-.7-3.5-.3-7.7 4.3-6.3 6.8-13.1 8.8-21.2 6.1-4.4-1.5-7.7-4.5-9.8-8.9-1.8-3.9-5.9-5.2-8.1-2.5" />
      </g>
    </g>
  </svg>
`;

const createDogWidget = () => {
  if (document.querySelector(".dog-widget")) {
    return;
  }

  const widget = document.createElement("div");
  widget.className = "dog-widget";
  widget.setAttribute("aria-live", "polite");

  const bubble = document.createElement("div");
  bubble.className = "dog-widget__bubble";
  bubble.textContent = dogWidgetLines[0];
  bubble.classList.add("is-visible");

  const button = document.createElement("button");
  button.className = "dog-widget__button";
  button.type = "button";
  button.setAttribute("aria-label", "Dog says something");
  button.innerHTML = `
    <span class="dog-widget__puppy-stage">
      ${dogWidgetNormalSvg}
      ${dogWidgetActiveSvg}
    </span>
  `;
  let expressionDogTimerId = null;
  let restoreDogTimerId = null;

  widget.append(bubble, button);
  document.body.appendChild(widget);

  button.addEventListener("click", () => {
    const randomIndex = Math.floor(Math.random() * dogWidgetLines.length);

    bubble.textContent = dogWidgetLines[randomIndex];

    if (expressionDogTimerId) {
      window.clearTimeout(expressionDogTimerId);
    }
    if (restoreDogTimerId) {
      window.clearTimeout(restoreDogTimerId);
    }

    button.classList.remove("is-speaking", "is-changing", "is-changing-back");
    button.classList.add("is-changing");

    expressionDogTimerId = window.setTimeout(() => {
      button.classList.add("is-speaking");
      button.classList.remove("is-changing");
      expressionDogTimerId = null;
    }, 130);

    restoreDogTimerId = window.setTimeout(() => {
      button.classList.add("is-changing-back");

      expressionDogTimerId = window.setTimeout(() => {
        button.classList.remove("is-speaking", "is-changing-back");
        expressionDogTimerId = null;
      }, 130);

      restoreDogTimerId = null;
    }, 1600);
  });
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", createDogWidget);
} else {
  createDogWidget();
}
