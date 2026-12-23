const home = document.querySelector<HTMLElement>(".home-main")!;
const scene = home.querySelector<HTMLElement>(".lore-scene")!;
const opening = scene.querySelector("img")!;
const video = scene.querySelector("video")!;
const backdrop = scene.querySelector("canvas")!.getContext("2d");
const player = home.querySelector<HTMLElement>(".lore-player")!;
const toggle = player.querySelector<HTMLButtonElement>(".lore-toggle")!;
const options = player.querySelector<HTMLElement>(".lore-options")!;
const volume = player.querySelector("input")!;
const exit = player.querySelector<HTMLButtonElement>(".lore-exit")!;
const message = home.querySelector<HTMLElement>(".lore-status")!;

let phase: "idle" | "opening" | "active" | "closing" = "idle";
let gain: GainNode | undefined;

// Fill the space around the picture on tall or ultrawide displays with its colors.
function updateBackdrop() {
  if (!backdrop || !backdrop.canvas.offsetWidth) return;
  const image = video.classList.contains("revealed") ? video : opening;
  backdrop.drawImage(image, 0, 0, backdrop.canvas.width, backdrop.canvas.height);
}

function setVolume(level: number) {
  if (gain) gain.gain.value = level;
  else video.volume = level;
}

function updateVolume() {
  setVolume(volume.valueAsNumber / 100);
  volume.setAttribute("aria-valuetext", volume.value + "%");
}

function prepareAudio() {
  // Some mobile browsers leave volume under hardware control.
  if (!gain && video.volume !== volume.valueAsNumber / 100 && window.AudioContext) {
    const audio = new AudioContext();
    gain = audio.createGain();
    audio.createMediaElementSource(video).connect(gain).connect(audio.destination);
    void audio.resume();
  }
  updateVolume();
}

function updateToggle() {
  const playing = phase === "active" && !video.paused;
  const busy = phase === "opening" || phase === "closing";
  const label = playing ? "Pause video" : "Play Lore of Aurelion";
  toggle.classList.toggle("playing", playing);
  toggle.setAttribute("aria-disabled", String(busy));
  toggle.setAttribute("aria-label", label);
  toggle.title = label;
}

async function fadeScene(visible: boolean) {
  home.classList.toggle("show-lore", visible);
  // Wait for the actual opacity transition, including reduced motion and reversals.
  await Promise.allSettled(scene.getAnimations().map(animation => animation.finished));
}

async function closeVideo(errorMessage = "") {
  if (phase === "idle" || phase === "closing") return;
  phase = "closing";
  message.textContent = errorMessage;
  if (options.contains(document.activeElement)) toggle.focus();
  options.inert = true;
  player.classList.remove("open");
  updateToggle();

  if (!video.paused) {
    const start = performance.now();
    const level = volume.valueAsNumber / 100;
    function fadeAudio(now: number) {
      if (phase !== "closing") return;
      const remaining = Math.max(0, 1 - Math.max(0, now - start) / 400);
      setVolume(level * remaining);
      if (remaining > 0) requestAnimationFrame(fadeAudio);
      else video.pause();
    }
    requestAnimationFrame(fadeAudio);
  }

  await fadeScene(false);
  video.pause();
  video.classList.remove("revealed");
  video.removeAttribute("src");
  video.load();
  updateVolume();
  phase = "idle";
  updateToggle();
}

function showError() {
  void closeVideo("The video couldn’t load. Press Play to try again.");
}

async function playVideo() {
  message.textContent = "";
  try {
    await video.play();
  } catch (error) {
    if (phase !== "active" || (error instanceof DOMException && error.name === "AbortError")) return;
    if (error instanceof DOMException && error.name === "NotAllowedError") {
      message.textContent = "Press Play to start the video.";
      updateToggle();
    } else {
      showError();
    }
  }
}

async function openVideo() {
  phase = "opening";
  message.textContent = "";
  options.inert = false;
  player.classList.add("open");
  updateToggle();
  prepareAudio();
  video.preload = "auto";
  video.src = video.dataset.src!;
  // The original starts on black. Dissolve to a still before starting it at 0.
  await opening.decode().catch(() => {}); // The film can still play if the still is unavailable.
  if (phase !== "opening") return;
  if (opening.naturalWidth) updateBackdrop();
  await fadeScene(true);
  if (phase !== "opening") return;
  phase = "active";
  void playVideo();
  updateToggle();
}

toggle.addEventListener("click", () => {
  if (phase === "idle") void openVideo();
  else if (phase === "active") {
    if (video.paused) void playVideo();
    else video.pause();
  }
});
volume.addEventListener("input", updateVolume);
exit.addEventListener("click", () => void closeVideo());
window.addEventListener("keydown", event => {
  if (event.key === "Escape") void closeVideo();
});
video.addEventListener("play", updateToggle);
video.addEventListener("pause", updateToggle);
video.addEventListener("ended", () => void closeVideo());
video.addEventListener("error", showError);
video.addEventListener("timeupdate", () => {
  // Keep the still in place until the film's own fade-in reaches the same scene.
  if (video.currentTime >= 1.55) {
    video.classList.add("revealed");
    updateBackdrop();
  }
});

updateVolume();
player.hidden = false;
