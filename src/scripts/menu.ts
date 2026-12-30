/**
 * Every dropdown closes on Escape, which gives its button the focus back, on a click outside and
 * when the focus moves out of it.
 */
for (const menu of document.querySelectorAll<HTMLDetailsElement>("[data-dropdown]")) {
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target as Node)) menu.open = false;
  });
  menu.addEventListener("focusout", ({ relatedTarget }) => {
    if (relatedTarget && !menu.contains(relatedTarget as Node)) menu.open = false;
  });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !menu.open) return;
      event.stopPropagation();
      menu.open = false;
      menu.querySelector("summary")!.focus();
    },
    true,
  );
}
