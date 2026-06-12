import { useEffect } from "react";

/**
 * Player audio INTERNO (niente Spotify).
 * Riproduce file audio incorporati nella pagina come data URI base64,
 * con dissolvenza incrociata quando cambia traccia (Avrai → Viva la Vida).
 *
 * Il primo .play() deve avvenire dentro un gesto utente (click): per
 * questo `initAudio()` va chiamato nell'onClick del phone. Dopo lo
 * sblocco i cambi di traccia partono da soli.
 *
 * Se `src` è vuoto (file non ancora inserito), non fa nulla: nessun errore.
 */

const TARGET_VOL = 0.6;
const FADE_MS = 1500;

const _audios = {};       // src -> HTMLAudioElement
const _fades = {};        // src -> intervalId
let _current = null;
let _unlocked = false;

function getAudio(src) {
  if (!_audios[src]) {
    const a = new Audio(src);
    a.loop = true;
    a.volume = 0;
    a.preload = "auto";
    _audios[src] = a;
  }
  return _audios[src];
}

function fade(audio, target, onDone) {
  const key = audio.src;
  clearInterval(_fades[key]);
  const from = audio.volume;
  const t0 = performance.now();
  _fades[key] = setInterval(() => {
    const p = Math.min(1, (performance.now() - t0) / FADE_MS);
    audio.volume = Math.max(0, Math.min(1, from + (target - from) * p));
    if (p >= 1) { clearInterval(_fades[key]); if (onDone) onDone(); }
  }, 40);
}

function switchTo(src) {
  if (!src || !_unlocked) return;
  const incoming = getAudio(src);
  if (_current === src) { incoming.play().catch(() => {}); return; }
  const outgoing = _current ? _audios[_current] : null;
  _current = src;
  incoming.volume = 0;
  incoming.play().catch(() => {});
  fade(incoming, TARGET_VOL);
  if (outgoing && outgoing !== incoming) fade(outgoing, 0, () => outgoing.pause());
}

function stopAll() {
  Object.values(_audios).forEach((a) => { clearInterval(_fades[a.src]); a.pause(); });
  _current = null;
}

/** Da chiamare DENTRO il click handler del phone (sblocca e avvia). */
export function initAudio(src) {
  _unlocked = true;
  if (src) switchTo(src);
}

export default function SpotifyPlayer({ src, active }) {
  useEffect(() => {
    if (!active) { stopAll(); return; }
    if (src) switchTo(src);
  }, [src, active]);
  useEffect(() => () => stopAll(), []);
  return null;
}
