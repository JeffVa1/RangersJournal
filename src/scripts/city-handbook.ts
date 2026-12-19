export function initializeCityHandbook() {
  const root = document.querySelector<HTMLElement>("[data-city-record]");
  if (!root) return;
  root.querySelector<HTMLSelectElement>("[data-city-switch]")?.addEventListener("change", event => {
    window.location.assign((event.target as HTMLSelectElement).value);
  });
  const key = `shattered-crown:city-progress:v1:${root.dataset.cityRecord}`;
  const inputs = Array.from(root.querySelectorAll<HTMLInputElement>("[data-progress-key]"));
  const status = root.querySelector<HTMLElement>("[data-progress-status]")!;
  let progress: Record<string, boolean> = {};
  let available = true;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (saved && typeof saved === "object" && !Array.isArray(saved)) progress = Object.fromEntries(Object.entries(saved).filter(([, value]) => typeof value === "boolean"));
    // Probe writes as some browsers permit reads while blocking persistence.
    localStorage.setItem(key, JSON.stringify(progress));
  } catch { available = false; }
  const update = () => {
    for (const input of inputs) { input.disabled = false; input.checked = progress[input.dataset.progressKey!] === true; }
    const modules = inputs.filter(input => !input.dataset.progressModule);
    root.querySelectorAll<HTMLElement>("[data-module-progress]").forEach(label => {
      const scenes = inputs.filter(input => input.dataset.progressModule === label.dataset.moduleProgress);
      label.textContent = `${scenes.filter(input => input.checked).length} / ${scenes.length} scenes ticked`;
    });
    const total = root.querySelector<HTMLElement>("[data-module-total]");
    if (total && modules.length) total.textContent = `${modules.filter(input => input.checked).length} / ${modules.length} modules completed`;
    root.querySelectorAll<HTMLElement>("[data-module-card]").forEach(card => card.classList.toggle("is-complete", progress[card.dataset.moduleCard!] === true));
    status.textContent = available ? "Progress saves on this browser, separately for each city. It does not sync between devices." : "Browser storage is unavailable. Checks work for this visit but will not be saved.";
  };
  inputs.forEach(input => input.addEventListener("change", () => {
    progress[input.dataset.progressKey!] = input.checked;
    try { localStorage.setItem(key, JSON.stringify(progress)); available = true; } catch { available = false; }
    update();
  }));
  window.addEventListener("storage", event => {
    if (event.key !== key) return;
    try { const saved = JSON.parse(event.newValue ?? "{}"); if (saved && typeof saved === "object" && !Array.isArray(saved)) { progress = saved; update(); } } catch { /* Keep the current checklist if another tab writes invalid data. */ }
  });
  update();
}
