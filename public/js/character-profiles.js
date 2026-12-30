const app = document.querySelector("[data-character-app]");
const gallery = app.querySelector(".characters-gallery");
const detail = app.querySelector("[data-character-detail]");
const stage = detail.querySelector(".characters-detail-vignette");
const panel = detail.querySelector(".character-profile-panel");
const back = detail.querySelector("[data-character-back]");
const cards = [...gallery.querySelectorAll("[data-character-card]")];
const profiles = [...panel.querySelectorAll("[data-character-profile]")];
const preview = app.querySelector(".gear-preview");
let selected = null;

// Each painting and its transparent cutout share the same coordinate system.
// Compute the three poses on resize. Hovering or opening never moves a hit target.
function measure() {
  const target = stage.getBoundingClientRect();
  const stacked = matchMedia("(max-aspect-ratio: 1/1)").matches;
  // offsetLeft is the sheet's final position, even during its slide-in.
  const right = stacked ? target.right - 8 : target.left + panel.offsetLeft;
  const left = stacked ? target.left + 8 : target.left;
  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    const art = card.querySelector(".character-art");
    const width = parseFloat(getComputedStyle(art).width);
    const focus = Number(card.dataset.focus);
    const origin = rect.left + rect.width * focus;
    const lift = 1.025;
    const start = Number(card.dataset.left);
    const end = Number(card.dataset.right);

    // Zoom around the same focal point and keep the background inside the slice.
    function crop(scale) {
      const excess = width - rect.width / scale;
      return `inset(0 ${excess * (1 - focus)}px 0 ${excess * focus}px)`;
    }
    // Fit the silhouette beside the sheet. The scenery can run underneath it.
    const scale = Math.min(target.height / rect.height, (right - left) / ((end - start) * width));
    const sceneWidth = width * scale;
    const sceneLeft = stacked
      ? (left + right - (start + end) * sceneWidth) / 2
      : Math.min(left, right - end * sceneWidth);
    const x = sceneLeft + focus * sceneWidth;
    const y = target.top + target.height / 2;
    art.style.setProperty("--fade-y", rect.height * scale < target.height - 1 ? "12%" : "0%");
    art.style.setProperty("--fade-left", sceneLeft > 1 ? "8%" : "0%");
    art.style.setProperty("--fade-right", sceneLeft + sceneWidth < target.right - 1 ? "15%" : "0%");
    art.style.setProperty("--slice", crop(1));
    art.style.setProperty("--lift-slice", crop(lift));
    art.style.setProperty("--lift", `scale(${lift})`);
    art.style.setProperty("--expand", `translate(${x - origin}px, ${y - rect.top - rect.height / 2}px) scale(${scale})`);
  }
}

function syncProfile() {
  const next = cards.find(card => card.dataset.characterId === location.hash.slice(1)) ?? null;
  if (next === selected) return;
  if (preview.open) preview.close();
  const previous = selected;
  selected = next;
  app.dataset.view = next ? "detail" : "gallery";
  gallery.inert = !!next;
  detail.inert = !next;
  detail.setAttribute("aria-hidden", String(!next));
  previous?.classList.remove("is-selected");

  if (next) {
    const painting = next.querySelector(".character-painting");
    gallery.style.setProperty("--profile-scene", `url("${painting.currentSrc || painting.src}")`);
    next.classList.add("is-selected");
    for (const profile of profiles) {
      const active = profile.dataset.characterProfile === next.dataset.characterId;
      profile.classList.toggle("is-active", active);
      profile.setAttribute("aria-hidden", String(!active));
    }
    panel.scrollTop = 0;
    back.focus({ preventScroll: true });
  } else {
    previous?.focus({ preventScroll: true });
  }
}

function closeProfile() {
  if (!selected) return;
  if (history.state?.fromGallery) {
    history.back();
  } else {
    history.replaceState(null, "", location.pathname + location.search);
    syncProfile();
  }
}

for (const card of cards) {
  card.addEventListener("click", () => {
    history.pushState({ fromGallery: true }, "", "#" + card.dataset.characterId);
    syncProfile();
  });
}
back.addEventListener("click", closeProfile);
panel.addEventListener("click", (event) => {
  const button = event.target.closest("[data-gear-name]");
  if (!button) return;
  preview.querySelector("h2").textContent = button.dataset.gearName;
  preview.querySelector("img").src = button.querySelector("img").src;
  preview.showModal();
});
preview.addEventListener("click", (event) => {
  if (event.target === preview) preview.close();
});
window.addEventListener("popstate", syncProfile);
window.addEventListener("hashchange", syncProfile);
window.addEventListener("keydown", event => {
  if (event.key === "Escape" && !event.repeat && !preview.open) closeProfile();
});
new ResizeObserver(measure).observe(app);
measure();
syncProfile();
