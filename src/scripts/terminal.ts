const terminal = document.querySelector<HTMLElement>("[data-terminal]");

const LINE_MS = 70;
const TYPE_MS = 24;
const HOLD_MS = 1100;

/** Plays the three tabs once: each command is typed, its output printed, then the next one. */
function play(window_: HTMLElement): void {
  const tabs = ["config", "plan", "apply"].map((id) => ({
    radio: window_.querySelector<HTMLInputElement>(`#tab-${id}`)!,
    lines: [...window_.querySelectorAll<HTMLElement>(`.panel-${id} code`)],
  }));
  const timers: number[] = [];
  const later = (run: () => void, ms: number): void => {
    timers.push(window.setTimeout(run, ms));
  };
  const stop = (): void => {
    timers.forEach((timer) => window.clearTimeout(timer));
    for (const { lines } of tabs) {
      for (const line of lines) line.classList.remove("queued", "typing");
    }
  };
  window_.addEventListener("pointerdown", stop, { once: true });
  window_.addEventListener("keydown", stop, { once: true });

  let at = 0;
  for (const { radio, lines } of tabs) {
    for (const line of lines) line.classList.add("queued");
    if (at === 0) radio.checked = true;
    else
      later(() => {
        radio.checked = true;
      }, at);
    for (const [index, line] of lines.entries()) {
      const typed = index === 0 && line.textContent!.startsWith("$ ");
      const steps = line.textContent!.length;
      later(() => {
        line.classList.remove("queued");
        if (!typed) return;
        line.style.setProperty("--typing", `${steps * TYPE_MS}ms`);
        line.style.setProperty("--steps", String(steps));
        line.classList.add("typing");
      }, at);
      at += typed ? steps * TYPE_MS + 250 : LINE_MS;
    }
    at += HOLD_MS;
  }
}

if (terminal && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  play(terminal);
}
