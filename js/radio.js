/* Radio del portfolio. Sustituye las maquetas por archivos propios o autorizados.
   Las rutas son relativas a la raíz del portfolio. No hay controles de salto. */
(async () => {
  /* Radio oficial: inicia YouTube solo al abrir el panel. Las maquetas quedan como opción local de pruebas. */
  function abrirRadioOficial() {
    const temas = [
      { titulo: "Back in Black", artista: "AC/DC", id: "pAgnJDJN4VA" },
      { titulo: "Thunderstruck", artista: "AC/DC", id: "v2AC41dglnM" },
      { titulo: "Sirius", artista: "The Alan Parsons Project", id: "OkC_oi0ksuw" },
      { titulo: "Killcam", artista: "HEALER", id: "D5k9KtQpuz8", permiteInsertar: true }
    ];
    const estilo = document.createElement("style");
    estilo.textContent = [
      ".portfolio-radio[data-preview=official]{grid-template-columns:1fr auto;max-width:min(23rem,calc(100vw - 1.8rem))}",
      ".portfolio-radio[data-preview=official] button{width:auto;padding:0 .72rem;font:inherit;white-space:nowrap}",
      ".radio-oficial{font-family:system-ui,sans-serif;width:min(34rem,calc(100vw - 1.5rem));max-width:none;box-sizing:border-box;max-height:calc(100dvh - 1.5rem);padding:clamp(.8rem,4vw,1.4rem);color:#eff6ff;background:#152947;border:1px solid #8fbfff;border-radius:1.15rem;box-shadow:0 24px 80px #06152870;overflow:auto}",
      ".radio-oficial::backdrop{background:#071225a8;backdrop-filter:blur(8px)}",
      ".radio-oficial .ro-head{display:flex;align-items:start;justify-content:space-between;gap:1rem;margin-bottom:.75rem}",
      ".radio-oficial h2,.radio-oficial p{margin:0}.radio-oficial h2{color:#fff;font-size:1.45rem}.radio-oficial .ro-meta{font-size:.86rem;color:#c4d6ef}",
      ".radio-oficial .ro-frame{margin:.75rem 0}.radio-oficial iframe{display:block;width:100%;height:auto;min-height:200px;aspect-ratio:16/9;border:0;border-radius:.65rem;background:#0b1528}",
      ".radio-oficial button{cursor:pointer;background:#21446b;color:#f3f8ff;border:1px solid #8fbfff;border-radius:.52rem;font:inherit;padding:.45rem .68rem}",
      ".radio-oficial .ro-list{list-style:none;padding:0;margin:.7rem 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.36rem}",
      ".radio-oficial .ro-list button{text-align:left;width:100%;height:100%;line-height:1.2}.radio-oficial .ro-list button[aria-pressed=true]{background:#e2efff;color:#122645}",
      ".radio-oficial .ro-list span{display:block;font-size:.73rem;line-height:1.35;margin-top:.18rem}",
      ".radio-oficial a{color:#d8eaff}.radio-oficial :focus-visible,.portfolio-radio[data-preview=official] :focus-visible{outline:2px solid #fff;outline-offset:3px}"
    ].join("\n");
    document.head.append(estilo);
    const dock = document.createElement("aside");
    dock.className = "portfolio-radio";
    dock.dataset.preview = "official";
    dock.setAttribute("aria-label", "Radio del portfolio");
    dock.innerHTML = '<div class="radio-copy"><strong>RADIO / FAVORITAS</strong><div class="radio-now"><p>Cuatro canciones</p></div></div><button type="button" aria-haspopup="dialog" aria-controls="radio-oficial">Escuchar</button>';
    const dialogo = document.createElement("dialog");
    dialogo.id = "radio-oficial";
    dialogo.className = "radio-oficial";
    dialogo.setAttribute("aria-labelledby", "radio-oficial-titulo");
    dialogo.innerHTML = '<div class="ro-head"><div><p class="ro-meta">RADIO / YOUTUBE</p><h2 id="radio-oficial-titulo">Mis favoritas</h2></div><button type="button" data-cerrar aria-label="Cerrar radio">Cerrar</button></div><p class="ro-meta" data-hint aria-live="polite">Elige una canción.</p><div class="ro-frame" data-frame></div><ul class="ro-list" aria-label="Canciones"></ul><a data-enlace target="_blank" rel="noopener noreferrer">Abrir en YouTube ↗</a>';
    document.body.append(dock, dialogo);
    const abrir = dock.querySelector("button");
    const lista = dialogo.querySelector("ul");
    const marco = dialogo.querySelector("[data-frame]");
    const enlace = dialogo.querySelector("[data-enlace]"); const aviso = dialogo.querySelector("[data-hint]");
    let actual = temas.findIndex(tema => tema.permiteInsertar);
    const botones = temas.map((tema, i) => {
      const item = document.createElement("li");
      const boton = document.createElement("button");
      boton.type = "button";
      boton.textContent = tema.titulo;
      const artista = document.createElement("span");
      artista.textContent = tema.artista;
      boton.append(artista);
      boton.addEventListener("click", () => { if (actual !== i) mostrar(i); });
      item.append(boton);
      lista.append(item);
      return boton;
    });
    function mostrar(i) {
      actual = i;
      const tema = temas[i];
      botones.forEach((boton, n) => boton.setAttribute("aria-pressed", String(n === i)));
      enlace.href = "https://www.youtube.com/watch?v=" + tema.id;
      enlace.setAttribute("aria-label", "Abrir " + tema.titulo + " de " + tema.artista + " en YouTube");
      marco.replaceChildren();
      marco.hidden = !tema.permiteInsertar;
      if (!tema.permiteInsertar) {
        aviso.textContent = tema.titulo + " · " + tema.artista + ". Escúchala en el canal oficial de YouTube.";
        return;
      }
      aviso.textContent = "Pulsa reproducir en el vídeo para escuchar " + tema.titulo + ".";
      const video = document.createElement("iframe");
      video.title = tema.titulo + " — " + tema.artista + " · YouTube";
      video.referrerPolicy = "strict-origin-when-cross-origin";
      video.allow = "encrypted-media; picture-in-picture; web-share";
      video.allowFullscreen = true;
      video.src = "https://www.youtube-nocookie.com/embed/" + tema.id + "?autoplay=0&playsinline=1";
      marco.replaceChildren(video);
    }
    abrir.addEventListener("click", () => { dialogo.showModal(); mostrar(actual); });
    dialogo.querySelector("[data-cerrar]").addEventListener("click", () => dialogo.close());
    dialogo.addEventListener("close", () => { marco.replaceChildren(); abrir.focus(); });
  }

  if (!(["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) && new URLSearchParams(location.search).get("radio") === "demo")) {
    abrirRadioOficial();
    return;
  }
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
