/* ============================================================================
   THEMES — la libreria delle "occasioni" del prodotto.
   ----------------------------------------------------------------------------
   Un REGALO = una THEME (qui sotto, identificata da una chiave) + il CONTENUTO
   (i dati personali: nome, foto, canzoni, ricordi, lettera).

   La THEME contiene tutto ciò che è "occasione/look":
     - preset : testi editoriali (copertina, stacchi, statistiche…) + accento
     - design : palette, font, simbolo (motif), sfondo

   Lo STESSO motore serve sia le DEMO (vedi ../demos.js) sia i regali veri creati
   dall'editor: entrambi sono { theme, content }. Aggiungere un'occasione qui la
   rende disponibile ovunque (demo, selettore di tema, editor).
   ========================================================================== */

export const THEMES = {
  /* 18° compleanno — tenero/classico, crema + oro, fiore */
  diciottesimo: {
    key: "diciottesimo",
    label: "Compleanni",
    sub: "18°, 30°, 50°… di ogni età",
    emoji: "🎂",
    preset: {
      occasion: "Compleanno",
      accent: "#E7B24C",
      kicker: "Un compleanno · un Wrapt",
      bigNumberWord: "",
      copy: {
        coverDateSuffix: "— oggi",
        coverCta: "tocca per iniziare ›",
        intro1: { big: "In principio", small: "tutto doveva ancora succedere." },
        intro2: { big: "E intanto", small: "un anno dopo l'altro, sei diventato te." },
        intro3: { big: "E ora…", small: "guardati. Sei tu." },
        statDaysKicker: "In tutti questi anni",
        statDaysLead: "giorni insieme.",
        statDaysMini: ["ore", "albe", "«ti voglio bene»"],
        statOrbitsLead: "giri intorno al sole.\nSempre tenendoti per mano.",
        songsKicker: "La colonna sonora di te",
        songsTitle: "Le tue 5",
      },
    },
    design: {
      motif: "daisy",
      paper: "linear-gradient(180deg,#FBF3E1,#F2E6C9)",
      flat: "#F0E5C8",
      text: "#2A2016", muted: "#8C7A5E",
      accent: "#D69A38", accent2: "#3E6B4E",
      line: "rgba(42,32,22,0.16)",
      sans: "'Archivo', system-ui, sans-serif",
      serif: "'Cormorant Garamond', Georgia, serif",
      stageBg: "radial-gradient(120% 80% at 50% 14%, #2c2418 0%, #1b160e 55%, #120e08 100%)",
    },
  },

  /* Anniversario di coppia — romantico, blush + bordeaux, cuori */
  fidanzati: {
    key: "fidanzati",
    label: "Anniversario di coppia",
    sub: "per chi si ama",
    emoji: "💌",
    preset: {
      occasion: "Anniversario",
      accent: "#C0506E",
      kicker: "La nostra storia · un Wrapt",
      bigNumberWord: "Insieme",
      copy: {
        coverDateSuffix: "— il giorno che è iniziato tutto",
        coverCta: "tocca per iniziare ›",
        intro1: { big: "Il primo giorno", small: "non sapevamo dove saremmo arrivati. Per fortuna." },
        intro2: { big: "E poi", small: "giorno dopo giorno, siamo diventati «noi»." },
        intro3: { big: "E ora…", small: "è solo l'inizio. Promesso." },
        statDaysKicker: "In questo tempo",
        statDaysLead: "giorni insieme.",
        statDaysMini: ["ore", "«buongiorno»", "«buonanotte»"],
        statOrbitsLead: "settimane insieme.\nLe prime di tantissime.",
        songsKicker: "La nostra colonna sonora",
        songsTitle: "Le nostre 5",
      },
    },
    design: {
      motif: "hearts",
      paper: "linear-gradient(180deg,#FBE8EE,#F2D2DD)",
      flat: "#F3D8E0",
      text: "#3A1E2A", muted: "#9C6E7E",
      accent: "#C0506E", accent2: "#8E3B57",
      line: "rgba(58,30,42,0.16)",
      sans: "'Playfair Display', Georgia, serif",
      serif: "'Cormorant Garamond', Georgia, serif",
      stageBg: "radial-gradient(120% 80% at 50% 14%, #3a2030 0%, #241019 55%, #160a10 100%)",
    },
  },

  /* Amicizia — vivace/giocoso, terracotta + teal, abbraccio */
  amiche: {
    key: "amiche",
    label: "Amicizia",
    sub: "per chi c'è da sempre",
    emoji: "🎈",
    preset: {
      occasion: "Anni di amicizia",
      accent: "#C46A2B",
      kicker: "La nostra storia · un Wrapt",
      bigNumberWord: "Insieme",
      copy: {
        coverDateSuffix: "— da una vita",
        coverCta: "tocca per iniziare ›",
        intro1: { big: "All'inizio", small: "eravamo due bambine e un banco di scuola." },
        intro2: { big: "E poi", small: "la vita ci ha portate lontano. Ma mai davvero." },
        intro3: { big: "E ora…", small: "siamo ancora qui." },
        statDaysKicker: "In tutto questo tempo",
        statDaysLead: "giorni di amicizia.",
        statDaysMini: ["ore al telefono", "risate", "segreti"],
        statOrbitsLead: "giri intorno al sole.\nSempre l'una accanto all'altra.",
        songsKicker: "La nostra colonna sonora",
        songsTitle: "Le nostre 5",
      },
    },
    design: {
      motif: "embrace",
      paper: "linear-gradient(180deg,#FFF0DE,#FBDFC1)",
      flat: "#FBE1C6",
      text: "#2A1B10", muted: "#9A7A5C",
      accent: "#E27A39", accent2: "#2E7D75",
      line: "rgba(42,27,16,0.16)",
      sans: "'Poppins', system-ui, sans-serif",
      serif: "'Caveat', cursive",
      stageBg: "radial-gradient(120% 80% at 50% 14%, #2c2014 0%, #1c1410 55%, #120d09 100%)",
    },
  },
};

/* Elenco compatto per i selettori (es. "scegli l'occasione" nell'editor). */
export const THEME_LIST = Object.values(THEMES).map((t) => ({
  key: t.key, label: t.label, sub: t.sub, emoji: t.emoji, accent: t.preset.accent,
}));

export const DEFAULT_THEME = "diciottesimo";

/* Un momento vuoto (foto + ricordo). I "momenti" sono liberi: se ne aggiungono
   e tolgono quanti se ne vuole (vedi store.js / editor). */
export const blankMoment = () => ({ big: "", label: "", memory: "", photo: "", mediaUrl: "", song: "", artist: "", spotifyUrl: "", previewUrl: "", trackUrl: "" });

/* Contenuto vuoto di partenza per una nuova occasione: l'editor parte da qui.
   NB: l'array dei momenti si chiama `years` perché è il nome che usa il motore
   (buildSlides/Slide); ogni elemento è un "momento" (foto + ricordo), liberi. */
export function blankContent(themeKey = DEFAULT_THEME) {
  return {
    theme: themeKey,
    recipient: "",
    birthDate: "",
    turning: 1,
    songTitle: "", songArtist: "", songUrl: "", songPreviewUrl: "", songTrackUrl: "",
    finalePhoto: "",
    years: [blankMoment(), blankMoment(), blankMoment()],
    topSongs: [
      { title: "", artist: "", note: "" }, { title: "", artist: "", note: "" },
      { title: "", artist: "", note: "" }, { title: "", artist: "", note: "" },
      { title: "", artist: "", note: "" },
    ],
    letter: "",
    signoff: "",
  };
}
