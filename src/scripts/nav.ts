const menu = document.querySelector<HTMLDetailsElement>("[data-menu]");
const list = document.querySelector<HTMLElement>("[data-pills]");

menu?.addEventListener("click", (event) => {
  if ((event.target as Element).closest("a")) menu.open = false;
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !menu?.open) return;
  menu.open = false;
  menu.querySelector("summary")!.focus();
});

/** A highlight that slides to the link under the pointer. */
if (list) {
  const pill = document.createElement("li");
  pill.className = "hover-pill";
  pill.setAttribute("aria-hidden", "true");
  pill.setAttribute("role", "presentation");
  list.append(pill);
  list.addEventListener("pointerover", (event) => {
    const link = (event.target as Element).closest("a");
    if (!link) return;
    pill.style.width = `${link.offsetWidth}px`;
    pill.style.translate = `${link.parentElement!.offsetLeft}px 0`;
    pill.style.opacity = link.hasAttribute("aria-current") ? "0" : "1";
  });
  list.addEventListener("pointerleave", () => {
    pill.style.opacity = "0";
  });
}
