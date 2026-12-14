/* Radio del portfolio. Sustituye las maquetas por archivos propios o autorizados.
   Las rutas son relativas a la raíz del portfolio. No hay controles de salto. */
(async () => {
  const script = document.currentScript;
  const root = new URL("../", script.src);
  const station = {
    label: "RADIO / DEMO",
    tracks: [
      { title: "Luz de fondo", artist: "Instrumental de demostración", file: "assets/radio/luz-de-fondo.wav" },
      { title: "Paseo orbital", artist: "Instrumental de demostración", file: "assets/radio/paseo-orbital.wav" }
    ]
  };
  if (!("Audio" in window)) return;

  // Las listas de prueba solo se leen desde el servidor local.
  if (["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
    try {
      const response = await fetch(new URL("assets/radio/playlist.local.json", root), { cache: "no-store" });
      const playlist = response.ok ? await response.json() : [];
      const tracks = Array.isArray(playlist) ? playlist.filter((track) =>
        typeof track?.title === "string" && typeof track?.artist === "string" &&
        typeof track?.file === "string" && /^assets\/radio\/[^/#?]+\.mp3$/i.test(track.file)) : [];
      if (tracks.length) {
        station.label = "RADIO";
        station.tracks = tracks;
      }
    } catch { /* La lista demo sigue disponible sin configuración local. */ }
  }
  if (!station.tracks.length) return;

  const audio = new Audio();
  audio.preload = "auto";
  audio.defaultMuted = true;
  audio.hidden = true;
  document.body.append(audio);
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
  let trackReady = false;
  let errors = 0;
  let revision = 0;
  let tunedAt = 0;
  let silentClock = false;
  let silentTimer;
  let localObjectUrl;
  let sourceVersion = 0;

  function stopSilentClock() {
    clearTimeout(silentTimer);
    silentClock = false;
  }

  function scheduleSilentAdvance() {
    clearTimeout(silentTimer);
    const duration = audio.duration;
    if (!silentClock || !Number.isFinite(duration) || duration <= 0) return;
    trackReady = true;
    show();
    silentTimer = setTimeout(advance, Math.max(50, duration * 1000 - (performance.now() - tunedAt)));
  }

  const show = (message) => {
    panel.dataset.on = String(!audio.muted);
    button.setAttribute("aria-pressed", String(!audio.muted));
    button.setAttribute("aria-label", audio.muted ? "Activar sonido de la radio" : "Silenciar la radio");
    const track = station.tracks[cursor];
    const visibleTrack = trackReady && !message;
    panel.dataset.playing = String(visibleTrack && (!audio.paused || silentClock));
    title.hidden = !visibleTrack;
    artist.hidden = !visibleTrack || !track.artist;
    status.hidden = visibleTrack && !audio.muted;
    status.textContent = message || (audio.muted ? "En silencio" : "Cargando pista…");
    title.textContent = visibleTrack ? track.title : "";
    artist.textContent = visibleTrack ? track.artist || "" : "";
  };

  function loadTrack() {
    stopSilentClock();
    tunedAt = performance.now();
    trackReady = false;
    const url = new URL(station.tracks[cursor].file, root);
    const version = ++sourceVersion;
    const assign = (source, objectUrl) => {
      if (localObjectUrl) URL.revokeObjectURL(localObjectUrl);
      localObjectUrl = objectUrl;
      button.disabled = false;
      audio.src = source;
      loaded = true;
      show();
      play();
    };
    if (station.label !== "RADIO") {
      assign(url.href);
      return;
    }
    // El servidor de vista previa puede no admitir búsquedas HTTP por rango.
    button.disabled = true;
    fetch(url).then((response) => {
      if (!response.ok) throw new Error("Pista local no disponible");
      return response.blob();
    }).then((blob) => {
      if (version !== sourceVersion) return;
      const objectUrl = URL.createObjectURL(blob);
      assign(objectUrl, objectUrl);
    }).catch(() => {
      if (version === sourceVersion) assign(url.href);
    });
  }

  function play() {
    const attempt = ++revision;
    audio.play().catch((error) => {
      if (attempt !== revision || error.name === "AbortError" || error.name === "NotSupportedError") return;
      if (error.name === "NotAllowedError" && audio.muted) {
        // Si el navegador bloquea el audio, el reloj de la emisora sigue avanzando.
        silentClock = true;
        scheduleSilentAdvance();
        return;
      }
      audio.muted = true;
      show("Pulsa para activar");
    });
  }

  button.addEventListener("click", () => {
    audio.muted = !audio.muted;
    show();
    if (!loaded) {
      errors = 0;
      loadTrack();
      return;
    }
    if (!audio.muted && silentClock) {
      const duration = audio.duration;
      if (Number.isFinite(duration) && duration > 0) {
        audio.currentTime = (performance.now() - tunedAt) / 1000 % duration;
      }
      stopSilentClock();
    }
    if (audio.paused) play();
  });

  function advance() {
    cursor = (cursor + 1) % station.tracks.length;
    loadTrack();
    show();
  }
  audio.addEventListener("loadedmetadata", scheduleSilentAdvance);
  audio.addEventListener("playing", () => {
    stopSilentClock();
    errors = 0;
    trackReady = true;
    show();
  });
  audio.addEventListener("ended", advance);
  audio.addEventListener("error", () => {
    if (!loaded || !audio.error) return;
    if (++errors < station.tracks.length) {
      advance();
      return;
    }
    revision++;
    stopSilentClock();
    loaded = false;
    audio.muted = true;
    show("Pistas no disponibles");
  });

  loadTrack();
})();
