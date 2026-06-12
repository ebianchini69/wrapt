import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Play, Pause, Pencil } from "lucide-react";
import { STORAGE_KEY } from "./utils/constants";
import { buildSlides } from "./utils/media";
import { getStorage } from "./utils/storage";
import Slide from "./components/Slide";
import Editor from "./components/Editor";
import Equalizer from "./components/Equalizer";
import PREVIEWS from "./assets/previews";
import { PRESET } from "./preset";
import { THEMES, blankContent } from "./product/themes";
import { loadGift, saveGift } from "./product/store";
// Font self-hosted (no Google Fonts CDN → nessun IP utente verso Google, GDPR-safe)
import "@fontsource/archivo/400.css";
import "@fontsource/archivo/500.css";
import "@fontsource/archivo/600.css";
import "@fontsource/archivo/700.css";
import "@fontsource/archivo/800.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/800.css";
import "@fontsource/playfair-display/900.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/caveat/600.css";
import "@fontsource/caveat/700.css";
import "./styles.css";

/** Estrae l'ID traccia da un link Spotify */
function spotifyTrackId(url) {
  if (!url) return null;
  const m = (url || "").match(/track\/([A-Za-z0-9]+)/);
  return m ? m[1] : null;
}

/* Sfuma il volume di <a> verso `to` in `ms` (anti-attacco/stacco "troncato"):
   le anteprime di 30s entrano/escono con un fade invece che di colpo.
   Cancellabile: una rampa nuova ha la precedenza su quella in corso. */
function rampVolume(a, to, ms, done) {
  if (!a) return;
  const from = a.volume;
  if (ms <= 0) { try { a.volume = to; } catch (e) { /* */ } if (done) done(); return; }
  const token = (a.__rampToken = (a.__rampToken || 0) + 1);
  const t0 = performance.now();
  const step = (now) => {
    if (a.__rampToken !== token) return;            // superata da una rampa più recente
    const k = Math.min(1, (now - t0) / ms);
    try { a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); } catch (e) { /* */ }
    if (k < 1) requestAnimationFrame(step);
    else if (done) done();
  };
  requestAnimationFrame(step);
  // Rete di sicurezza: in tab in background requestAnimationFrame si ferma → il
  // volume resterebbe bloccato. Un timeout (che gira anche in background) chiude la rampa.
  setTimeout(() => { if (a.__rampToken === token) { try { a.volume = to; } catch (e) { /* */ } } }, ms + 60);
}

export default function App({ demo = null }) {
  // In modalità demo (landing → "Un assaggio") usiamo un contenuto finto e il
  // preset della demo, senza toccare cloud/locale né mostrare l'editor.
  // PRIVACY: lo stato iniziale NON deve mai essere il contenuto di un altro regalo.
  // Per un regalo del prodotto si parte VUOTO e si attende il caricamento dal cloud,
  // così non lampeggia mai la storia di un altro mentre il regalo vero arriva.
  const [content, setContent] = useState(demo ? demo.content : blankContent());
  // Tema attivo: dalla demo, oppure dal tema scelto nel contenuto (content.theme,
  // impostato dall'editor / theme builder), altrimenti il preset di default.
  const themeFromContent = (!demo && content.theme && THEMES[content.theme]) ? THEMES[content.theme] : null;
  const activePreset = demo ? demo.preset : (themeFromContent ? themeFromContent.preset : PRESET);
  const design = demo ? demo.design : (themeFromContent ? themeFromContent.design : null);
  // Simbolo dell'occasione + colori VERI (gli SVG non leggono var() CSS).
  const motif = design ? (design.motif || "daisy") : "daisy";
  const motifColor = design ? design.accent : "#C46A2B";
  const motifColor2 = design ? design.accent2 : "#2E5A41";
  const [loaded, setLoaded] = useState(false);
  const [save, setSave] = useState("idle");
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [videoOn, setVideoOn] = useState(false);
  const timer = useRef(null);
  const storage = useRef(getStorage());
  const audioRef = useRef(null);

  // ID del regalo (multi-regalo): ?g=<id>. Se presente, carica/salva quel regalo.
  const giftId = useMemo(() => { if (demo) return null; try { return new URLSearchParams(window.location.search).get("g"); } catch (e) { return null; } }, [demo]);

  useEffect(() => {
    if (demo) { setLoaded(true); return; }   // demo: nessun caricamento
    (async () => {
      // Regalo identificato da un ID (creato dall'editor / "crea nuovo").
      if (giftId) {
        const g = await loadGift(giftId);
        if (g) setContent({ ...blankContent(g.theme), ...g,
          years: Array.isArray(g.years) ? g.years : [],
          topSongs: Array.isArray(g.topSongs) ? g.topSongs : [] });
        setLoaded(true);
        return;
      }
      let cloud = null, local = null;
      // 1. il cloud è la versione PUBBLICATA (quella che vede chi riceve il regalo)
      try {
        const r = await fetch("/api/content", { cache: "no-store" });
        if (r.ok) { const d = await r.json(); if (d && d.content) cloud = d.content; }
      } catch (e) { /* offline o api assente: si usa il locale */ }
      // 2. salvataggio locale su questo dispositivo (per chi sta editando)
      try {
        const res = await storage.current.get(STORAGE_KEY);
        if (res && res.value) local = JSON.parse(res.value);
      } catch (e) { /* nessun salvataggio locale */ }
      // si tiene il più recente tra cloud e locale
      let st = null;
      if (cloud && local) st = (cloud.updatedAt || 0) >= (local.updatedAt || 0) ? cloud : local;
      else st = cloud || local;
      if (st) {
        const merged = { ...blankContent(st.theme), ...st,
          years: Array.isArray(st.years) ? st.years : [],
          topSongs: Array.isArray(st.topSongs) ? st.topSongs : [] };
        setContent(merged);
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (demo || !loaded) return;   // demo: non salvare nulla
    setSave("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        if (giftId) await saveGift(giftId, content);   // multi-regalo: per ID (locale + cloud)
        else await storage.current.set(STORAGE_KEY, JSON.stringify({ ...content, updatedAt: Date.now() }));
        setSave("saved");
      } catch (e) { setSave("err"); }
    }, 600);
    return () => clearTimeout(timer.current);
  }, [content, loaded]);

  /* Pubblica online: manda il contenuto al cloud così il link pubblico (quello
     che vede chi riceve il regalo) mostra le tue modifiche. Si chiama quando chiudi
     l'editor con "Fatto" o tocchi "Pubblica online". */
  const [pub, setPub] = useState("idle"); // idle | saving | saved | err
  const publish = useCallback(async (data) => {
    setPub("saving");
    try {
      const url = giftId ? `/api/content?id=${encodeURIComponent(giftId)}` : "/api/content";
      const r = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: giftId || undefined, content: { ...data, updatedAt: Date.now() } }),
      });
      setPub(r.ok ? "saved" : "err");
      return r.ok;
    } catch (e) { setPub("err"); return false; }
  }, [giftId]);

  /* L'editor (configuratore) è riservato a chi crea il regalo: appare solo se
     l'URL contiene ?modifica. Chi riceve il regalo non lo vede. */
  const canEdit = useMemo(() => { if (demo) return false; try { return new URLSearchParams(window.location.search).has("modifica"); } catch (e) { return false; } }, [demo]);

  const slides = useMemo(() => buildSlides(content, activePreset), [content, activePreset]);
  const total = slides.length;
  const s = slides[Math.min(i, total - 1)];

  const next = useCallback(() => setI((p) => Math.min(p + 1, total - 1)), [total]);
  const prev = useCallback(() => setI((p) => Math.max(p - 1, 0)), []);

  useEffect(() => {
    const k = (e) => {
      if (editing) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === " ") { e.preventDefault(); setPlaying((p) => !p); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [next, prev, editing]);

  /* La canzone giusta per una data slide.
     - copertina/intro → Avrai
     - dall'ultimo anno (2025) in poi → di nuovo Avrai, fino al finale
     - anni → la canzone dell'anno (il 2008 senza scelta → Viva la Vida)
     - slide "le 5 canzoni" → la prima del cuore */
  const slideTrack = useCallback((idx) => {
    const j = Math.min(Math.max(idx, 0), total - 1);
    if (j <= 1) return spotifyTrackId(content.songUrl);
    let lastYearIdx = -1;
    for (let k = 0; k < slides.length; k++) if (slides[k].type === "year") lastYearIdx = k;
    if (lastYearIdx >= 0 && j >= lastYearIdx) return spotifyTrackId(content.songUrl);
    const sl = slides[j];
    if (sl.type === "year") {
      const own = spotifyTrackId(sl.spotifyUrl) || spotifyTrackId(sl.mediaUrl);
      if (own) return own;
      if (sl.age === 0) return spotifyTrackId(content.vivaLaVidaUrl);
      return null;
    }
    if (sl.type === "songs" && content.topSongs && content.topSongs.length)
      return spotifyTrackId(content.topSongs[0].spotifyUrl);
    return null;
  }, [slides, total, content.songUrl, content.vivaLaVidaUrl, content.topSongs]);

  const currentTrackId = useMemo(() => slideTrack(i), [slideTrack, i]);

  /* Teniamo l'ultima traccia, così il lettore non sparisce sulle slide senza canzone. */
  const lastTrack = useRef(null);
  useEffect(() => { if (currentTrackId) lastTrack.current = currentTrackId; }, [currentTrackId]);
  const shownTrackId = currentTrackId || lastTrack.current || spotifyTrackId(content.songUrl);

  /* Titolo/artista per ogni traccia, per il lettore. */
  const trackMeta = useMemo(() => {
    const m = {};
    const put = (url, title, artist) => { const id = spotifyTrackId(url); if (id) m[id] = { title, artist }; };
    content.years.forEach((y) => put(y.spotifyUrl, y.song, y.artist));
    (content.topSongs || []).forEach((t) => put(t.spotifyUrl, t.title, t.artist));
    put(content.songUrl, content.songTitle, content.songArtist);
    put(content.vivaLaVidaUrl, "Viva la Vida", "Coldplay");
    return m;
  }, [content]);

  // "Canzone giusta" (regali nuovi): se la slide-anno ha un'anteprima risolta
  // via iTunes, suona QUELLA; altrimenti la canzone principale risolta. Senza
  // anteprima diretta si usa il vecchio percorso Spotify (regali legacy).
  const curSong = useMemo(() => {
    if (s && s.type === "year" && s.previewUrl) return { title: s.song, artist: s.artist, preview: s.previewUrl, url: s.trackUrl };
    if (s && s.type === "songs" && content.topSongs && content.topSongs[0] && content.topSongs[0].previewUrl)
      return { title: content.topSongs[0].title, artist: content.topSongs[0].artist, preview: content.topSongs[0].previewUrl, url: content.topSongs[0].trackUrl };
    if (content.songPreviewUrl) return { title: content.songTitle, artist: content.songArtist, preview: content.songPreviewUrl, url: content.songTrackUrl || content.songUrl };
    return null;
  }, [s, content.topSongs, content.songPreviewUrl, content.songTitle, content.songArtist, content.songTrackUrl, content.songUrl]);

  const previewMp3 = (curSong && curSong.preview) || ((shownTrackId && PREVIEWS[shownTrackId]) ? PREVIEWS[shownTrackId].mp3 : null);
  const meta = curSong ? { title: curSong.title, artist: curSong.artist } : (trackMeta[shownTrackId] || { title: content.songTitle, artist: content.songArtist });
  const fullUrl = (curSong && curSong.url) || (shownTrackId ? `https://open.spotify.com/track/${shownTrackId}` : null);

  /* La musica segue la slide: cambia traccia e (se in play) riparte da sola.
     Funziona su mobile perché è un <audio> nostro: dopo il primo tocco che lo
     sblocca, possiamo cambiare canzone e farla ripartire senza altri tocchi. */
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    // Stop (pausa o slide senza musica): SFUMA e poi metti in pausa (niente taglio netto).
    if (!(playing && !videoOn && previewMp3)) {
      rampVolume(a, 0, 260, () => { try { a.pause(); } catch (e) { /* */ } });
      return;
    }
    /* Avvia/cambia SOLO quando ti fermi (~280ms): così i tocchi veloci non ricaricano
       l'audio a raffica. Cambio traccia → fade out corto, poi nuova con fade in. */
    const t = setTimeout(() => {
      const switching = !a.src.endsWith(previewMp3);
      // La traccia parte SEMPRE subito (mai legata al fade): il fade è solo cosmetico.
      const fadeIn = () => { a.__fadingOut = false; a.volume = 0; a.play().then(() => rampVolume(a, 1, 650)).catch(() => {}); };
      if (switching) { a.src = previewMp3; fadeIn(); }   // cambio canzone: imposta subito + fade in
      else if (a.paused) fadeIn();                       // ripresa dopo pausa: fade in
      else rampVolume(a, 1, 400);                        // già in play: assicura volume pieno
    }, 280);
    return () => clearTimeout(t);
  }, [previewMp3, playing, videoOn]);

  // Loop morbido dell'anteprima da 30s: sfuma in chiusura, riparte da capo con fade in.
  const onAudioTimeUpdate = useCallback(() => {
    const a = audioRef.current;
    if (!a || !a.duration || a.paused) return;
    const rem = a.duration - a.currentTime;
    if (rem < 0.7 && !a.__fadingOut) { a.__fadingOut = true; rampVolume(a, 0, Math.max(80, rem * 1000)); }
  }, []);
  const onAudioEnded = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    a.__fadingOut = false;
    try { a.currentTime = 0; a.volume = 0; a.play().then(() => rampVolume(a, 1, 650)).catch(() => {}); } catch (e) { /* */ }
  }, []);

  const ensurePlay = () => { const a = audioRef.current; if (a) { try { const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* */ } } };
  const togglePlay = () => {
    if (playing) setPlaying(false);              // l'effetto fa il fade-out + pausa
    else { setPlaying(true); ensurePlay(); }
  };

  /* Video click-to-play: la musica si ferma quando parte il video; riprende cambiando slide. */
  useEffect(() => { setVideoOn(false); }, [i]);
  const onPlayVideo = useCallback(() => {
    setVideoOn(true);
    if (audioRef.current) audioRef.current.pause();
  }, []);

  /* Avanzamento automatico (come Spotify Wrapped): in "play", dopo la durata della
     slide si passa alla successiva. Sul video non avanza, così non lo taglia. */
  useEffect(() => {
    if (!playing || editing || videoOn) return;
    if (i >= total - 1) { setPlaying(false); return; }
    const t = setTimeout(() => next(), s.dur);
    return () => clearTimeout(t);
  }, [playing, editing, videoOn, i, s.dur, total, next]);

  const tap = (e) => {
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const goPrev = x < e.currentTarget.clientWidth * 0.32;
    if (!playing) { setPlaying(true); ensurePlay(); }  // primo tocco: avvia musica + scorrimento
    if (goPrev) prev(); else next();
  };
  const stop = (e) => e.stopPropagation();

  // PRIVACY/UX: finché il regalo non è caricato dal cloud non mostriamo le slide
  // (che altrimenti partirebbero da un contenuto non ancora del destinatario) —
  // solo una schermata d'attesa neutra. Risolve il "lampo" della storia sbagliata.
  if (!demo && !loaded) {
    return (
      <div className="stage" style={{ background: "radial-gradient(120% 80% at 50% 14%, #2a2530 0%, #16141a 60%, #0e0c12 100%)", display: "grid", placeItems: "center" }}>
        <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", color: "#9a8fa0", fontSize: 14, letterSpacing: 1.5 }}>un attimo… ✨</div>
      </div>
    );
  }

  return (
    <div className="stage" style={design ? {
      "--bg": design.paper, "--flat": design.flat, "--text": design.text,
      "--muted": design.muted, "--accent": design.accent, "--accent2": design.accent2,
      "--line": design.line, "--sans": design.sans, "--serif": design.serif,
      background: design.stageBg,
    } : { "--accent": activePreset.accent }}>
      {demo && (
        <a href="/" onClick={stop} style={{ position: "fixed", top: 12, left: 14, zIndex: 60, textDecoration: "none", fontFamily: "system-ui, sans-serif", fontSize: 13, fontWeight: 600, color: "#FFF8EC", background: "rgba(33,30,24,0.55)", padding: "8px 14px", borderRadius: 999, WebkitBackdropFilter: "blur(3px)", backdropFilter: "blur(3px)" }}>← indietro</a>
      )}
      <div className="phone" onClick={editing ? undefined : tap}>
        <div className="bars" onClick={stop}>
          {slides.map((sl, idx) => (
            <div key={idx} className="bar" onClick={() => setI(idx)}>
              <span key={idx === i ? `fill-${i}-${playing}` : `fill-${idx}`} className="fill" style={{
                width: idx < i ? "100%" : idx === i ? undefined : "0%",
                animation: idx === i && playing ? `grow ${sl.dur}ms linear forwards` : "none" }} />
            </div>
          ))}
        </div>

        {canEdit && <button className="editbtn" onClick={(e) => { stop(e); setEditing(true); setPlaying(false); }}><Pencil size={15} /> Modifica la tua storia</button>}

        <div className="content" key={i}>
          <Slide s={s} c={content} stop={stop} restart={() => { setI(0); setPlaying(false); }} videoOn={videoOn} onPlayVideo={onPlayVideo} p={activePreset} demo={!!demo} motif={motif} motifColor={motifColor} motifColor2={motifColor2} />
        </div>

        {/* Durante un video, i comandi nativi (soprattutto su Android) "mangiano" il
            tocco e bloccano l'avanzamento della storia: queste frecce sopra il video
            permettono sempre di andare avanti/indietro. */}
        {videoOn && (() => {
          const navBtn = { position: "absolute", top: "50%", transform: "translateY(-50%)", zIndex: 30, width: 46, height: 46, borderRadius: "50%", background: "rgba(33,30,24,0.55)", color: "#FFF8EC", border: "none", fontSize: 26, lineHeight: 1, paddingBottom: 4, cursor: "pointer", WebkitBackdropFilter: "blur(3px)", backdropFilter: "blur(3px)", boxShadow: "0 4px 16px rgba(0,0,0,0.3)" };
          return (
            <>
              <button aria-label="indietro" onClick={(e) => { stop(e); setVideoOn(false); prev(); }} style={{ ...navBtn, left: 8 }}>‹</button>
              <button aria-label="avanti" onClick={(e) => { stop(e); setVideoOn(false); next(); }} style={{ ...navBtn, right: 8 }}>›</button>
            </>
          );
        })()}

        <div className={"player-dock" + (i === 0 ? " dock-hidden" : "")} onClick={stop}>
          <div className="miniplayer" onClick={(e) => { stop(e); togglePlay(); }}>
            <span className="mp-eq" data-on={playing ? "1" : "0"}><Equalizer /></span>
            <span className="mp-info"><b>{meta.title || "♫"}</b>{meta.artist ? <i>{meta.artist}</i> : null}</span>
            {fullUrl && <a className="mp-link" href={fullUrl} target="_blank" rel="noreferrer" onClick={stop} aria-label="Apri su Spotify">Spotify ↗</a>}
            <span className="mp-toggle" aria-hidden>{playing ? <Pause size={18} /> : <Play size={18} />}</span>
          </div>
          <audio ref={audioRef} playsInline preload="auto" onTimeUpdate={onAudioTimeUpdate} onEnded={onAudioEnded} />
        </div>
      </div>

      <p className="hint">{demo ? "🔊 alza il volume · tocca per iniziare" : save === "saving" ? "salvataggio…" : save === "saved" ? "✓ salvato su questo dispositivo" : save === "err" ? "⚠ salvataggio non riuscito" : "tocca per iniziare · ◀▶ frecce · spazio = play"}</p>

      {editing && canEdit && <Editor content={content} setContent={setContent} onClose={() => { setEditing(false); if (content.hasOwnerEmail) publish(content); }} save={save} pub={pub} publish={publish} />}
    </div>
  );
}
