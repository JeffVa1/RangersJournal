/** Topic visibility is independent of module/scene completion. Search indexes all notes. */
export function initializeCityTopics(root: HTMLElement) {
  const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-city-topic]"));
  const toggles = Array.from(root.querySelectorAll<HTMLInputElement>("[data-topic-toggle]"));
  const status = root.querySelector<HTMLElement>("[data-topic-status]");
  const empty = root.querySelector<HTMLElement>("[data-topic-empty]");
  const key = `shattered-crown:city-topics:v1:${root.dataset.cityRecord}`;
  const defaults = Object.fromEntries(panels.map(panel => [panel.id, panel.id === "general-info"]));
  let selected: Record<string, boolean> = { ...defaults };
  let available = true;
  const parse = (value: string | null) => {
    const saved: unknown = JSON.parse(value ?? "null");
    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? { ...defaults, ...Object.fromEntries(Object.entries(saved).filter(([id, active]) => id in defaults && typeof active === "boolean")) }
      : { ...defaults };
  };
  try { selected = parse(localStorage.getItem(key)); } catch { available = false; }

  const update = () => {
    panels.forEach(panel => panel.hidden = selected[panel.id] !== true);
    toggles.forEach(input => {
      input.disabled = false;
      input.checked = selected[input.dataset.topicToggle!] === true;
    });
    const count = panels.filter(panel => !panel.hidden).length;
    if (empty) empty.hidden = count > 0;
    if (status) status.textContent = `${count} of ${panels.length} topics shown. ${available ? "Selections save on this browser." : "Storage unavailable; selections apply to this visit."}`;
    root.dataset.topicsReady = "true";
  };
  const save = () => {
    try { localStorage.setItem(key, JSON.stringify(selected)); available = true; }
    catch { available = false; }
    update();
  };
  const reveal = (hash: string, scroll = false) => {
    let id: string;
    try { id = decodeURIComponent(hash.replace(/^#/, "")); } catch { return; }
    const target = document.getElementById(id);
    if (!target || !root.contains(target)) return;
    const panel = target.closest<HTMLElement>("[data-city-topic]");
    if (panel && !selected[panel.id]) { selected[panel.id] = true; save(); }
    let current: HTMLElement | null = target;
    while (current && current !== root) {
      if (current instanceof HTMLDetailsElement) current.open = true;
      current = current.parentElement;
    }
    if (scroll) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  };
  toggles.forEach(input => input.addEventListener("change", () => {
    const id = input.dataset.topicToggle!;
    selected[id] = input.checked;
    const panel = panels.find(item => item.id === id);
    if (input.checked && panel instanceof HTMLDetailsElement) panel.open = true;
    if (!input.checked && window.location.hash) {
      let target: HTMLElement | null = null;
      try { target = document.getElementById(decodeURIComponent(window.location.hash.slice(1))); } catch { /* Ignore an invalid fragment. */ }
      if (target?.closest("[data-city-topic]")?.id === id) history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    save();
  }));
  const selectAll = (active: boolean) => { panels.forEach(panel => selected[panel.id] = active); save(); };
  root.querySelector("[data-topics-all]")?.addEventListener("click", () => selectAll(true));
  root.querySelector("[data-topics-clear]")?.addEventListener("click", () => {
    history.replaceState(null, "", window.location.pathname + window.location.search);
    selectAll(false);
  });
  root.querySelectorAll<HTMLElement>("[data-topic-tools]").forEach(tools => tools.hidden = false);
  root.querySelector("[data-city-controls]")?.removeAttribute("hidden");
  const visibleDetails = () => panels.filter(panel => !panel.hidden).flatMap(panel => [
    ...(panel instanceof HTMLDetailsElement ? [panel] : []),
    ...Array.from(panel.querySelectorAll<HTMLDetailsElement>("details"))
  ]);
  root.querySelector("[data-city-expand]")?.addEventListener("click", () => visibleDetails().forEach(section => section.open = true));
  root.querySelector("[data-city-collapse]")?.addEventListener("click", () => visibleDetails().forEach(section => section.open = false));
  root.addEventListener("click", event => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
    if (link?.origin === window.location.origin && link.pathname === window.location.pathname && link.hash) reveal(link.hash, true);
  });
  window.addEventListener("hashchange", () => reveal(window.location.hash, true));
  window.addEventListener("storage", event => {
    if (event.key !== key && event.key !== null) return;
    try { selected = parse(event.key === null ? null : event.newValue); update(); } catch { /* Keep current topics on malformed storage. */ }
  });
  update();
  reveal(window.location.hash, true);
}
