/* ============================================================================
   PRESET — il "template" di un'occasione (white-label)
   ----------------------------------------------------------------------------
   Questo file contiene TUTTO ciò che cambia da prodotto a prodotto: il tipo di
   occasione, i testi editoriali (copertina, slide-stacco, statistiche, finale),
   il colore d'accento e quante "slide-anno" mostrare.

   I dati PERSONALI (nome, foto, canzoni, ricordi, lettera) NON stanno qui:
   vivono nel contenuto modificabile dall'Editor (vedi utils/constants.js) e si
   salvano sul dispositivo. Così un'unica app serve infiniti regali:
   basta cambiare PRESET (o sceglierne uno da PRESETS) e i contenuti.

   Per creare un nuovo regalo:
     1. scegli/duplica un preset qui sotto e mettilo in ACTIVE
     2. apri l'app e usa «Modifica» per nome, foto, canzoni, ricordi, lettera
   ========================================================================== */

/* Preset attualmente in uso. Cambia questo per cambiare occasione. */
const ACTIVE = "diciottesimo";

/* ---- Libreria di preset pronti ---- */
export const PRESETS = {
  /* 18° compleanno — il preset storico da cui è nato il prodotto */
  diciottesimo: {
    occasion: "18° compleanno",
    accent: "#E7B24C",                 // dorato
    span: 18,                          // quante slide-anno (anni di vita)
    kicker: "Diciotto anni · un Wrapt",
    bigNumberWord: "Diciotto",
    unit: "anni",
    heroSong: { title: "Avrai", artist: "Claudio Baglioni" },
    copy: {
      coverDateSuffix: "— oggi",       // mostrato dopo la data di nascita
      coverCta: "tocca per iniziare ›",
      intro1: { big: "In principio", small: "c'era una bambina che doveva ancora diventare tutto." },
      intro2: { big: "Avrai", small: "il tuo tempo per andar lontano, camminerai dimenticando, ti fermerai sognando…" },
      intro3: { big: "E ora…", small: "guardati. Sei tu, intera." },
      statDaysKicker: "In questi diciotto anni",
      statDaysLead: "giorni insieme.",
      statDaysMini: ["ore", "albe", "«ti voglio bene»"],
      statOrbitsLead: "giri intorno al sole.\nSempre tenendoti per mano.",
      songsKicker: "La colonna sonora di te",
      songsTitle: "Le tue 5",
      finaleBig: "Avrai",
      finaleLead: "sorrisi sul tuo viso,\ncome ad agosto grilli e stelle…",
    },
  },

  /* Compleanno generico (es. 30°, 50°…) — esempio di altro template */
  compleanno: {
    occasion: "Compleanno",
    accent: "#E08AA0",                 // rosa
    span: 30,
    kicker: "La tua vita · un Wrapt",
    bigNumberWord: "",
    unit: "anni",
    heroSong: { title: "", artist: "" },
    copy: {
      coverDateSuffix: "— oggi",
      coverCta: "tocca per iniziare ›",
      intro1: { big: "In principio", small: "tutto doveva ancora succedere." },
      intro2: { big: "E poi…", small: "un anno dopo l'altro, sei diventato te." },
      intro3: { big: "E ora…", small: "eccoti qui. Auguri." },
      statDaysKicker: "In tutti questi anni",
      statDaysLead: "giorni vissuti.",
      statDaysMini: ["ore", "albe", "risate"],
      statOrbitsLead: "giri intorno al sole.\nE non hai ancora finito.",
      songsKicker: "La tua colonna sonora",
      songsTitle: "Le tue 5",
      finaleBig: "Auguri",
      finaleLead: "Tanti auguri.\nIl meglio deve ancora venire.",
    },
  },

  /* Anniversario di coppia — esempio di template "due persone" */
  anniversario: {
    occasion: "Anniversario",
    accent: "#C0506E",                 // bordeaux/rosa
    span: 25,
    kicker: "La nostra storia · un Wrapt",
    bigNumberWord: "",
    unit: "anni insieme",
    heroSong: { title: "", artist: "" },
    copy: {
      coverDateSuffix: "— oggi",
      coverCta: "tocca per iniziare ›",
      intro1: { big: "Il primo giorno", small: "non sapevamo dove saremmo arrivati." },
      intro2: { big: "Insieme", small: "un anno dopo l'altro, la nostra storia." },
      intro3: { big: "E ora…", small: "siamo ancora qui. Per scelta." },
      statDaysKicker: "In tutti questi anni",
      statDaysLead: "giorni insieme.",
      statDaysMini: ["ore", "albe", "«ti amo»"],
      statOrbitsLead: "giri intorno al sole.\nSempre mano nella mano.",
      songsKicker: "La nostra colonna sonora",
      songsTitle: "Le nostre 5",
      finaleBig: "Noi",
      finaleLead: "Eccoci.\nE il bello deve ancora venire.",
    },
  },
};

export const PRESET = PRESETS[ACTIVE];
