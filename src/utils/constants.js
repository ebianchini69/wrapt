import PHOTO0 from "../assets/photo0.js";
import PHOTO1 from "../assets/photo1.js";
import AVRAI_AUDIO from "../assets/audioAvrai.js";
import VIVA_AUDIO from "../assets/audioViva.js";
import CONTENT from "../assets/content.js"; // contenuto reale dal backup di Elena

export const CREAM = "#FBF6EC", GOLD = "#E7B24C", ROSE = "#E08AA0";

/* Audio incorporato nella pagina (data URI base64). Niente Spotify, niente
   file esterni: la musica vive dentro il regalo e funziona offline.
   Vuoto finché Elena non invia i file. */
export const AUDIO = {
  avrai: AVRAI_AUDIO,        // prime due slide
  vivaLaVida: VIVA_AUDIO || AVRAI_AUDIO, // dal 2008; se manca, continua Avrai
};

// Nel prodotto i ricordi sono SEMPRE dell'utente: nessun contenuto personale
// precompilato nel bundle.
export const MEMORIES = [];

// Default NEUTRO: è solo una rete di sicurezza per la forma dei campi;
// i regali veri partono vuoti e si compilano dall'editor.
const BASE_DEFAULTS = {
  recipient: "",
  birthDate: "",
  birthYear: 2000,
  turning: 18,
  songTitle: "",
  songArtist: "",
  songUrl: "",
  vivaLaVidaUrl: "",
  lyrics: "",
  years: Array.from({ length: 18 }, () => ({
    memory: "", song: "", artist: "", spotifyUrl: "", photo: "", mediaUrl: "",
  })),
  topSongs: [
    { title: "Brano del cuore n.1", artist: "Artista", note: "la prima in classifica", spotifyUrl: "" },
    { title: "Brano n.2", artist: "Artista", note: "", spotifyUrl: "" },
    { title: "Brano n.3", artist: "Artista", note: "", spotifyUrl: "" },
    { title: "Brano n.4", artist: "Artista", note: "", spotifyUrl: "" },
    { title: "Brano n.5", artist: "Artista", note: "", spotifyUrl: "" },
  ],
  letter: "",
  signoff: "",
};

/* Contenuto effettivo: il backup di Elena ha la precedenza, BASE_DEFAULTS resta
   come rete di sicurezza per eventuali campi non presenti nel backup. */
export const DEFAULTS = { ...BASE_DEFAULTS, ...CONTENT };

export const STORAGE_KEY = "wrapt:local:v1";

export const THEMES = {
  night:  { bg: "radial-gradient(ellipse at 50% 18%, #34336a 0%, #1b1a42 48%, #0a0920 100%)", fx: "stars" },
  dawn:   { bg: "linear-gradient(180deg, #6d7fae 0%, #b9a4bb 30%, #c9b6c0 50%, #f2d6c0 82%, #f8e7cf 100%)", fx: "" },
  summer: { bg: "radial-gradient(ellipse at 30% 25%, #f4a259 0%, #e86f4e 50%, #b8324e 100%)", fx: "" },
  autumn: { bg: "linear-gradient(160deg, #d98324 0%, #b8451f 55%, #6e1e23 100%)", fx: "leaves" },
  winter: { bg: "linear-gradient(170deg, #cdd9e6 0%, #8ea7c4 50%, #4a5f80 100%)", fx: "" },
  spring: { bg: "radial-gradient(ellipse at 50% 75%, #cfe3a8 0%, #a8cf9a 35%, #d9c0d4 80%, #f6e9d6 100%)", fx: "petals" },
  rose:   { bg: "radial-gradient(ellipse at 50% 30%, #b8526e 0%, #7e2a45 55%, #3d1226 100%)", fx: "" },
  plum:   { bg: "linear-gradient(165deg, #5b2a6b 0%, #36204f 55%, #160f2c 100%)", fx: "stars" },
  ink:    { bg: "radial-gradient(ellipse at 50% 40%, #1f1d2e 0%, #14121f 60%, #0a0911 100%)", fx: "" },
};
