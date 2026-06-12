import { useEffect, useRef } from "react";

/**
 * Lettore Spotify comandabile via codice (iFrame API ufficiale).
 * A differenza di un iframe normale, qui possiamo far partire/cambiare la
 * canzone con un comando: così il clic dell'utente sulla slide (o su "avanti")
 * avvia la musica, senza dover premere il play dentro il widget.
 *
 * Nota browser: il PRIMO avvio deve avvenire dentro un gesto utente (un clic).
 * Per questo `spotifyEnsure()` va chiamato nei click handler.
 */

let controller = null;   // controller Spotify
let currentId = null;    // traccia attualmente caricata
let pendingId = null;    // traccia da avviare appena il controller è pronto
let unlocked = false;    // true dopo il primo gesto utente
let scriptAdded = false;

function addScript() {
  if (scriptAdded) return;
  scriptAdded = true;
  const tag = document.createElement("script");
  tag.src = "https://open.spotify.com/embed/iframe-api/v1";
  tag.async = true;
  document.body.appendChild(tag);
}

/** Avvia o cambia la canzone. Chiamare dentro un clic (almeno la prima volta). */
export function spotifyEnsure(trackId) {
  if (!trackId) return;
  unlocked = true;
  if (!controller) { pendingId = trackId; return; }
  if (currentId !== trackId) {
    controller.loadUri("spotify:track:" + trackId);
    currentId = trackId;
  }
  try { controller.play(); } catch (e) { /* il play arriverà col gesto */ }
}

/** Mette in pausa la musica (es. quando parte un video con audio proprio). */
export function spotifyPause() {
  if (controller) { try { controller.pause(); } catch (e) { /* */ } }
}

export default function SpotifyEmbed({ trackId }) {
  const holder = useRef(null);

  // Crea il controller una sola volta
  useEffect(() => {
    const startId = trackId || pendingId;
    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      if (controller || !holder.current) return;
      currentId = startId;
      IFrameAPI.createController(
        holder.current,
        { width: "100%", height: 80, uri: "spotify:track:" + startId },
        (ctrl) => {
          controller = ctrl;
          if (pendingId && pendingId !== currentId) {
            ctrl.loadUri("spotify:track:" + pendingId);
            currentId = pendingId;
          }
          if (unlocked) { try { ctrl.play(); } catch (e) { /* */ } }
        }
      );
    };
    addScript();
  }, []);

  // Cambia traccia quando si cambia slide (dopo lo sblocco, parte da sola)
  useEffect(() => {
    if (!trackId || !controller) return;
    if (currentId !== trackId) {
      controller.loadUri("spotify:track:" + trackId);
      currentId = trackId;
    }
    if (unlocked) { try { controller.play(); } catch (e) { /* */ } }
  }, [trackId]);

  return <div className="spotify-embed"><div ref={holder} /></div>;
}
