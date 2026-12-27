if (window.matchMedia("(hover: hover)").matches) {
  document.addEventListener(
    "pointermove",
    (event) => {
      const card = (event.target as Element).closest<HTMLElement>(".card");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--x", `${event.clientX - box.left}px`);
      card.style.setProperty("--y", `${event.clientY - box.top}px`);
    },
    { passive: true },
  );
}

if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  /** Blocks below the fold rise once when reached, each a little after its neighbor. */
  const reveal = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry, index) => {
        const element = entry.target as HTMLElement;
        element.style.animationDelay = `${index * 80}ms`;
        element.classList.replace("pending", "enter");
        element.addEventListener("animationend", () => element.classList.remove("enter"), {
          once: true,
        });
        reveal.unobserve(element);
      });
  });
  for (const element of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
    if (element.getBoundingClientRect().top < window.innerHeight) continue;
    element.classList.add("pending");
    reveal.observe(element);
  }

  /** Drawings run once, when most of them is on screen. */
  const play = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("play");
        play.unobserve(entry.target);
      }
    },
    { threshold: 0.7 },
  );
  for (const element of document.querySelectorAll("[data-play]")) play.observe(element);
}
