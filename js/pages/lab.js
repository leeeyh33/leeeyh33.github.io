import { mountProjects } from "../components/home-highlights.js";
import { bootPage } from "../core/boot.js";

bootPage();
mountProjects(document.querySelector("#home-lab-highlight"));
