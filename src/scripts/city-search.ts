import type { CitySearchEntry } from "../lib/city-markdown";

let searchIndex: Promise<CitySearchEntry[]> | undefined;
const normalize = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function initializeCitySearch() {
  document.querySelectorAll<HTMLElement>("[data-city-search]").forEach(root => {
    const input = root.querySelector<HTMLInputElement>("[data-search-input]")!;
    const scope = root.querySelector<HTMLSelectElement>("[data-search-scope]")!;
    const status = root.querySelector<HTMLElement>("[data-search-status]")!;
    const results = root.querySelector<HTMLOListElement>("[data-search-results]")!;
    const clear = root.querySelector<HTMLButtonElement>("[data-search-clear]")!;
    document.addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && root.getClientRects().length) {
        event.preventDefault(); input.focus(); input.scrollIntoView({ block: "center" });
      }
    });
    let revision = 0;
    let timeout: ReturnType<typeof setTimeout>;
    const search = async () => {
      const request = ++revision;
      const query = input.value.trim();
      results.replaceChildren();
      results.hidden = true;
      clear.hidden = !query;
      if (query.length < 2) { status.textContent = "Type at least two characters to search city notes and modules."; return; }
      status.textContent = "Searching the archive…";
      try {
        searchIndex ??= fetch("/WorldLore/search.json", { credentials: "same-origin" }).then(async response => {
          if (!response.ok) throw new Error("Search is unavailable. Reopen the archive and try again.");
          return response.json();
        }).catch(error => { searchIndex = undefined; throw error; });
        const index = await searchIndex;
        if (request !== revision) return;
        const terms = normalize(query).split(/\s+/).slice(0, 12);
        const matches = index.filter(entry => !scope.value || entry.city === scope.value).map(entry => {
          const title = normalize(entry.title), context = normalize(entry.context), body = normalize(entry.text);
          const combined = `${title} ${context} ${body}`;
          const score = terms.every(term => combined.includes(term)) ? terms.reduce((sum, term) => sum + (title.includes(term) ? 12 : 0) + (context.includes(term) ? 3 : 0) + (body.includes(term) ? 1 : 0), 0) : 0;
          return { entry, score };
        }).filter(match => match.score).sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
        const visible = matches.slice(0, 30);
        for (const { entry } of visible) {
          const row = document.createElement("li");
          const link = document.createElement("a");
          link.href = entry.href;
          const title = document.createElement("strong"); title.textContent = entry.title;
          const context = document.createElement("span"); context.className = "city-search-context"; context.textContent = entry.context;
          const snippet = document.createElement("span");
          const offset = Math.max(0, normalize(entry.text).indexOf(terms.find(term => normalize(entry.text).includes(term)) ?? terms[0]) - 65);
          snippet.textContent = `${offset ? "…" : ""}${entry.text.trim().slice(offset, offset + 220)}${entry.text.length > offset + 220 ? "…" : ""}`;
          link.append(context, title, snippet); row.append(link); results.append(row);
        }
        results.hidden = !visible.length;
        status.textContent = matches.length ? `${matches.length} matching sections${matches.length > 30 ? "; showing the first 30. Add a keyword to narrow the results." : ". Choose a result to open its notes."}` : "No matching notes. Try another name or keyword, or search all cities & modules.";
      } catch (error) { if (request === revision) status.textContent = error instanceof Error ? error.message : "Search is unavailable. Try again."; }
    };
    input.addEventListener("input", () => { clearTimeout(timeout); ++revision; timeout = setTimeout(search, 140); });
    scope.addEventListener("change", search);
    clear.addEventListener("click", () => { input.value = ""; search(); input.focus(); });
    input.addEventListener("keydown", event => {
      if (event.key === "Escape") { input.value = ""; search(); }
      if (event.key === "ArrowDown") { event.preventDefault(); results.querySelector<HTMLAnchorElement>("a")?.focus(); }
      if (event.key === "Enter") { event.preventDefault(); if (!results.hidden) results.querySelector<HTMLAnchorElement>("a")?.click(); }
    });
  });
}
