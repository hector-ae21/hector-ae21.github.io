const RESET_MS = 2000;

document.addEventListener("click", async (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>("[data-copy]");
  if (!button) return;
  const status = document.querySelector<HTMLElement>("[data-copy-status]")!;
  let state = "done";
  try {
    await navigator.clipboard.writeText(button.dataset["copy"]!);
  } catch {
    state = "failed";
  }
  status.textContent = button.dataset[state === "done" ? "copied" : "failed"]!;
  button.dataset["state"] = state;
  window.setTimeout(() => {
    delete button.dataset["state"];
    status.textContent = "";
  }, RESET_MS);
});
