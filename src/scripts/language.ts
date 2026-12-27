/** A click on the language switch is remembered and keeps the current query and anchor. */
document.addEventListener("click", (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>("[data-language]");
  if (!link) return;
  try {
    localStorage.setItem("site-lang", link.dataset["language"]!);
  } catch {
    /** Without storage the browser language decides again on the next visit. */
  }
  link.href = link.pathname + location.search + location.hash;
});
