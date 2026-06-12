import { PRESET } from "../preset";

/* Video ospitati direttamente nell'app (in public/videos): suonano inline e
   affidabili anche su mobile, senza la pagina "Accedi" di Drive.
   Chiave = ID del file Drive; valore = { src, startAt? }. Vuoto nel prodotto:
   ogni regalo usa i propri link video. */
const HOSTED_VIDEOS = {};

/** Riconosce video diretti (file) / Drive / YouTube / Vimeo / immagine.
   `direct: true` → è un file video vero (tag <video>), non un iframe. */
export function parseMedia(url, photo) {
  const u = (url || "").trim();
  if (u) {
    let m;
    /* file video diretto (ospitato da noi o link diretto a .mp4/.webm/.mov) */
    if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(u) || u.startsWith("/videos/"))
      return { kind: "video", src: u, direct: true };
    /* Google Drive: se il file è ospitato da noi → video vero, altrimenti iframe Drive */
    if ((m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/)) || (m = u.match(/[?&]id=([\w-]+)/))) {
      if (HOSTED_VIDEOS[m[1]]) { const h = HOSTED_VIDEOS[m[1]]; return { kind: "video", src: h.startAt ? `${h.src}#t=${h.startAt}` : h.src, direct: true, startAt: h.startAt }; }
      return { kind: "video", src: `https://drive.google.com/file/d/${m[1]}/preview` };
    }
    if ((m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]+)/)))
      return { kind: "video", src: `https://www.youtube.com/embed/${m[1]}` };
    if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)))
      return { kind: "video", src: `https://player.vimeo.com/video/${m[1]}` };
    /* Ignora link Spotify — non sono media visualizzabili */
    if (/open\.spotify\.com/i.test(u)) { /* skip, gestito da spotifyUrl */ }
    else if (/^https?:\/\/\S+\.(jpe?g|png|gif|webp|avif)(\?\S*)?$/i.test(u)) return { kind: "image", src: u };
    else if (/^https?:\/\//.test(u)) return { kind: "image", src: u };
  }
  if (photo) return { kind: "image", src: photo };
  return { kind: "empty" };
}

export const itNum = (n) => Math.round(n).toLocaleString("it-IT");

/** Ridimensiona la foto caricata per tenere il file leggero */
export function resizeImage(file, maxW = 860) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = r.result;
    };
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

/** Costruisce l'array di slide a partire dai dati di contenuto.
   Il numero di slide-anno segue d.years.length (parametrico): le slide vengono
   divise in tre blocchi con statistiche/stacchi nei punti dei terzi. I testi
   editoriali (stacchi, ecc.) arrivano dal PRESET dell'occasione. */
export function buildSlides(d, preset = PRESET) {
  const N = d.years.length;
  const a = Math.round(N / 3), b = Math.round((2 * N) / 3);
  const yr = (i) => d.birthYear + i;
  const palette = ["summer", "spring", "summer", "autumn", "winter", "rose"];
  const yearSlide = (i) => ({
    type: "year", dur: parseMedia(d.years[i].mediaUrl).kind === "video" ? 14000 : 6000,
    theme: palette[i % palette.length], age: i, year: yr(i), ...d.years[i],
  });
  const range = (x, y) => Array.from({ length: Math.max(0, y - x) }, (_, k) => yearSlide(x + k));
  const c = preset.copy;
  return [
    { type: "cover", dur: 7000, theme: "night" },
    { type: "inter", dur: 5000, theme: "dawn", big: c.intro1.big, small: c.intro1.small },
    ...range(0, a),
    { type: "stat", dur: 7000, theme: "night", variant: "days" },
    ...range(a, b),
    { type: "inter", dur: 5000, theme: "rose", big: c.intro2.big, small: c.intro2.small },
    ...range(b, N),
    { type: "stat", dur: 7000, theme: "plum", variant: "orbits" },
    { type: "songs", dur: 9000, theme: "plum" },
    { type: "letter", dur: 15000, theme: "ink" },
    // Il finale è la chiusura "E ora… guardati, sei tu": selfie + «Avrai» piccola.
    { type: "finale", dur: 13000, theme: "spring" },
  ];
}
