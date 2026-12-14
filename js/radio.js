/* Radio del portfolio. Sustituye las maquetas por archivos propios o autorizados.
   Las rutas son relativas a la raíz del portfolio. No hay controles de salto. */
(() => {
  const script = document.currentScript;
  const root = new URL("../", script.src);
  const station = {
    label: "RADIO / DEMO",
    tracks: [
      { title: "Luz de fondo", artist: "Instrumental de demostración", file: "assets/radio/luz-de-fondo.wav" },
      { title: "Paseo orbital", artist: "Instrumental de demostración", file: "assets/radio/paseo-orbital.wav" }
    ]
  };
  if (!station.tracks.length || !("Audio" in window)) return;

  const audio = new Audio();
  audio.preload = "none";
  audio.muted = true;
  audio.volume = 0.42;

  const panel = document.createElement("aside");
  panel.className = "portfolio-radio";
  panel.setAttribute("aria-label", "Radio del portfolio");
  panel.dataset.on = "false";
  panel.innerHTML = `<div class="radio-copy"><strong></strong><div class="radio-now" role="status" aria-atomic="true"><p data-radio-status>En silencio</p><p data-radio-title hidden></p><p data-radio-artist hidden></p></div></div>
    <button type="button" aria-label="Activar sonido de la radio" aria-pressed="false">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z"/><path class="radio-off" d="m16 10 5 5m0-5-5 5"/><path class="radio-on" d="M16 9a5 5 0 0 1 0 6m3-8a8 8 0 0 1 0 10"/></svg>
    </button>`;
  panel.querySelector("strong").textContent = station.label;
  const button = panel.querySelector("button");
  const status = panel.querySelector("[data-radio-status]");
  const title = panel.querySelector("[data-radio-title]");
  const artist = panel.querySelector("[data-radio-artist]");
  document.body.append(panel);

  let cursor = 0;
  let loaded = false;
  let started = false;
  let trackReady = false;
  let errors = 0;
  let revision = 0;

  const show = (message) => {
    panel.dataset.on = String(!audio.muted);
    button.setAttribute("aria-pressed", String(!audio.muted));
    button.setAttribute("aria-label", audio.muted ? "Activar sonido de la radio" : "Silenciar la radio");
    const track = station.tracks[cursor];
    const visibleTrack = started && trackReady && !message;
    title.hidden = !visibleTrack;
    artist.hidden = !visibleTrack || !track.artist;
    status.hidden = visibleTrack && !audio.muted;
    status.textContent = message || (audio.muted ? "En silencio" : "Cargando pista…");
    title.textContent = visibleTrack ? track.title : "";
    artist.textContent = visibleTrack ? track.artist || "" : "";
  };

  function loadTrack() {
    trackReady = false;
    audio.src = new URL(station.tracks[cursor].file, root).href;
    loaded = true;
  }

  function play() {
    const attempt = ++revision;
    audio.play().catch((error) => {
      if (attempt !== revision || error.name === "AbortError" || error.name === "NotSupportedError") return;
      audio.muted = true;
      show("Pulsa para activar");
    });
  }

  button.addEventListener("click", () => {
    audio.muted = !audio.muted;
    show();
    if (audio.muted) return;
    if (!started) errors = 0;
    started = true;
    if (!loaded) loadTrack();
    if (audio.paused) play();
  });

  function advance() {
    cursor = (cursor + 1) % station.tracks.length;
    loadTrack();
    show();
    play();
  }
  audio.addEventListener("playing", () => {
    errors = 0;
    trackReady = true;
    show();
  });
  audio.addEventListener("ended", () => {
    if (started) advance();
  });
  audio.addEventListener("error", () => {
    if (!started || !audio.error) return;
    if (++errors < station.tracks.length) {
      advance();
      return;
    }
    revision++;
    loaded = false;
    started = false;
    audio.muted = true;
    show("Pistas no disponibles");
  });
})();
