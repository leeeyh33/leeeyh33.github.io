import { initHomeHighlights } from "../components/home-highlights.js";
import { initReadIn } from "../components/read-in.js";
import { initTimeline } from "../components/timeline.js";
import { bootPage } from "../core/boot.js";

bootPage({ isHome: true });
initReadIn();
initHomeHighlights();
initTimeline();
