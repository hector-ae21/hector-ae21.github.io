const toggles = document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]");
const root = document.documentElement;

const sync = (): void => {
  for (const toggle of toggles) {
    toggle.setAttribute("aria-pressed", String(root.dataset["theme"] === "dark"));
  }
};

const flip = (): void => {
  root.dataset["theme"] = root.dataset["theme"] === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("theme", root.dataset["theme"]);
  } catch {
    /** Storage can be unavailable; the choice then lasts for this page only. */
  }
  sync();
};

for (const toggle of toggles) {
  toggle.addEventListener("click", flip);
  toggle.hidden = false;
}
sync();
