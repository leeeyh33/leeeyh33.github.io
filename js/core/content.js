// The only place that fetches site content (JSON indexes and Markdown posts).

const COLLECTION_URLS = {
  notes: "./data/notes.json",
  lab: "./data/lab.json",
  timeline: "./data/timeline.json",
  articles: "./data/articles.json",
};

const cache = new Map();

const fetchJson = (url) => {
  if (!cache.has(url)) {
    const request = fetch(url, { cache: "no-cache" })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load ${url}`);
        }

        return response.json();
      })
      .catch((error) => {
        cache.delete(url); // never keep a failed request around
        throw error;
      });

    cache.set(url, request);
  }

  return cache.get(url);
};

// name: "notes" | "lab" | "timeline"
export const loadCollection = (name) => {
  if (!COLLECTION_URLS[name]) {
    throw new Error(`Unknown collection: ${name}`);
  }

  return fetchJson(COLLECTION_URLS[name]);
};

// Find a post's metadata in the requested collection first, then in the other one.
export const findPost = async (slug, collection) => {
  const order = collection === "lab" ? ["lab", "notes"] : ["notes", "lab"];

  for (const name of order) {
    try {
      const posts = await loadCollection(name);
      const post = posts.find((item) => item.slug === slug);

      if (post) {
        return { post, collection: name };
      }
    } catch (error) {
      // try the next collection
    }
  }

  throw new Error("Post metadata not found");
};

// Load posts/<slug>.<locale>.md, falling back to the original language, then posts/<slug>.md.
export const loadPostMarkdown = async (slug, locale, originalLocale) => {
  const candidates = [];

  if (locale) {
    candidates.push({ url: `./posts/${slug}.${locale}.md`, isTranslated: locale !== originalLocale });
  }

  if (originalLocale && originalLocale !== locale) {
    candidates.push({ url: `./posts/${slug}.${originalLocale}.md`, isTranslated: false });
  }

  candidates.push({ url: `./posts/${slug}.md`, isTranslated: false });

  for (const candidate of candidates) {
    const response = await fetch(candidate.url, { cache: "no-cache" });

    if (response.ok) {
      return { markdown: await response.text(), isTranslated: candidate.isTranslated };
    }
  }

  throw new Error("Post not found");
};
