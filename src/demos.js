/* ============================================================================
   DEMO — tre prototipi mostrati dalla landing ("Un assaggio").
   Contenuti FINTI (foto stock + nomi inventati), per far vedere il formato.
   Le foto sono stock A TEMA e A COLORI da Pexels (gratuite, riutilizzabili).
   Ogni ID è scelto da ricerche per tema (baby, couple, friends…) e verificato.
   Per cambiarne una: metti un altro ID Pexels in px(...).
   Ogni demo = { preset, design, content }.
   ========================================================================== */

// Foto Pexels: px(ID) → quella foto, ritagliata in verticale, a colori, stabile.
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900&h=1500&fit=crop`;

/* ---------------------------------------------------------------- 18 ANNI */
const diciottesimo = {
  preset: {
    occasion: "18° compleanno",
    accent: "#E7B24C",
    kicker: "Diciotto anni · un Wrapt",
    bigNumberWord: "Diciotto",
    copy: {
      coverDateSuffix: "— oggi",
      coverCta: "tocca per iniziare ›",
      intro1: { big: "In principio", small: "c'era una bambina che doveva ancora diventare tutto." },
      intro2: { big: "E intanto", small: "un anno dopo l'altro, sei diventata te." },
      intro3: { big: "E ora…", small: "guardati. Sei tu, intera." },
      statDaysKicker: "In questi diciotto anni",
      statDaysLead: "giorni insieme.",
      statDaysMini: ["ore", "albe", "«ti voglio bene»"],
      statOrbitsLead: "giri intorno al sole.\nSempre tenendoti per mano.",
      songsKicker: "La colonna sonora di te",
      songsTitle: "Le tue 5",
    },
  },
  design: {
    // Tenero e classico: crema + oro + verde salvia, font Archivo.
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

  content: {
    recipient: "Sofia",
    birthDate: "12 marzo 2008",
    birthYear: 2008,
    turning: 18,
    songTitle: "Avrai",
    songArtist: "Claudio Baglioni",
    songUrl: "https://music.apple.com/it/album/avrai/211511333?i=211513786&uo=4",
    songPreviewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/8a/2c/22/8a2c2201-6e3a-83fa-f650-7c3f9c9a8b10/mzaf_1845940583482356129.plus.aac.p.m4a",
    songTrackUrl: "https://music.apple.com/it/album/avrai/211511333?i=211513786&uo=4",
    finalePhoto: px(18251000),
    years: [
      { age: 0, year: 2008, photo: px(20770621), memory: "Sei arrivata di notte. Da quel pianto, il mondo ha avuto un altro centro." },
      { age: 3, year: 2011, photo: px(5275834), memory: "Le prime scarpe, le prime cadute. Ti rialzavi sempre ridendo." },
      { age: 6, year: 2014, photo: px(8544494), memory: "Primo giorno di scuola: lo zaino più grande di te, il cuore enorme." },
      { age: 11, year: 2019, photo: px(10484680), memory: "La porta della cameretta che si chiude un po'. È giusto così." },
      { age: 15, year: 2023, photo: px(32369851), memory: "Musica a tutto volume, primi batticuori, primi «no» a mamma." },
      { age: 18, year: 2026, photo: px(30512447), memory: "Eccoti. Più alta, più tua, più libera. Pronta a volare." },
    ],
    topSongs: [
      { title: "Avrai", artist: "Claudio Baglioni", note: "la nostra, da sempre", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/8a/2c/22/8a2c2201-6e3a-83fa-f650-7c3f9c9a8b10/mzaf_1845940583482356129.plus.aac.p.m4a", trackUrl: "https://music.apple.com/it/album/avrai/211511333?i=211513786&uo=4" },
      { title: "A te", artist: "Jovanotti", note: "" },
      { title: "La cura", artist: "Franco Battiato", note: "" },
      { title: "Vivo per lei", artist: "Bocelli & Giorgia", note: "" },
      { title: "Meraviglioso", artist: "Negramaro", note: "" },
    ],
    letter:
      "Sofia,\n\ndiciotto anni fa sei arrivata e da quel giorno il tempo ha avuto un altro nome.\nTi ho vista diventare grande un giorno alla volta, e ogni giorno ho pensato: che fortuna.\n\nOra è il momento di andare lontano. Vai pure: io resto qui, il posto dove tornare.\n\nTi amo, sempre.",
    signoff: "Mamma",
  },
};

/* ---------------------------------------------------- 1 MESE DA FIDANZATI */
const fidanzati = {
  preset: {
    occasion: "Primo mese insieme",
    accent: "#C0506E",
    kicker: "Un mese · un Wrapt",
    bigNumberWord: "Quattro",
    copy: {
      coverDateSuffix: "— il giorno che è iniziato tutto",
      coverCta: "tocca per iniziare ›",
      intro1: { big: "Il primo giorno", small: "non sapevamo dove saremmo arrivati. Per fortuna." },
      intro2: { big: "E poi", small: "giorno dopo giorno, siamo diventati «noi»." },
      intro3: { big: "E ora…", small: "è solo l'inizio. Promesso." },
      statDaysKicker: "In questo primo mese",
      statDaysLead: "giorni insieme.",
      statDaysMini: ["ore", "«buongiorno»", "«buonanotte»"],
      statOrbitsLead: "settimane insieme.\nLe prime di tantissime.",
      songsKicker: "La nostra colonna sonora",
      songsTitle: "Le nostre 5",
    },
  },
  design: {
    // Romantico: blush + bordeaux, titoli in Playfair Display (serif elegante).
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

  content: {
    recipient: "Noi",
    birthDate: "9 maggio",
    birthYear: 2026,
    turning: 1,
    statDays: 30,
    statOrbits: "4",
    songTitle: "Ti amo",
    songArtist: "Umberto Tozzi",
    songUrl: "https://music.apple.com/it/album/ti-amo/1612333242?i=1612333473&uo=4",
    songPreviewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/04/22/ba/0422ba09-e565-1b66-0cce-b5c09b9c62c8/mzaf_7946122049348922209.plus.aac.p.m4a",
    songTrackUrl: "https://music.apple.com/it/album/ti-amo/1612333242?i=1612333473&uo=4",
    finalePhoto: px(4942815),
    years: [
      { big: "1", label: "Giorno 1 · il primo messaggio", photo: px(31558934), memory: "«Ciao, ci conosciamo?» E da lì il telefono non si è più spento." },
      { big: "5", label: "Giorno 5 · il primo caffè", photo: px(8528876), memory: "Doveva durare mezz'ora. Siamo usciti dal bar che era già buio." },
      { big: "12", label: "Giorno 12 · quella sera", photo: px(34409906), memory: "Pioggia, una giacca sola in due, e nessuna voglia di tornare a casa." },
      { big: "21", label: "Giorno 21 · la verità", photo: px(4646198), memory: "L'ho pensato e basta: ecco, sei tu. Non lo dirò ancora, ma è così." },
      { big: "30", label: "Giorno 30 · oggi", photo: px(16190555), memory: "Un mese. Sembra ieri, e sembra da sempre." },
    ],
    topSongs: [
      { title: "Ti amo", artist: "Umberto Tozzi", note: "quella che canti male apposta", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/04/22/ba/0422ba09-e565-1b66-0cce-b5c09b9c62c8/mzaf_7946122049348922209.plus.aac.p.m4a", trackUrl: "https://music.apple.com/it/album/ti-amo/1612333242?i=1612333473&uo=4" },
      { title: "La nostra canzone", artist: "—", note: "quella della prima sera" },
      { title: "Perfect", artist: "Ed Sheeran", note: "" },
      { title: "Vivere", artist: "Vasco Rossi", note: "" },
      { title: "Sere nere", artist: "Tiziano Ferro", note: "" },
    ],
    letter:
      "Amore,\n\nè passato un mese e mi sembra di conoscerti da una vita.\nNon so dove andremo, ma so che voglio scoprirlo con te.\n\nGrazie per quel primo «ciao».\n\nTuo, sempre.",
    signoff: "io",
  },
};

/* ------------------------------------------------------ 30 ANNI DA AMICHE */
const amiche = {
  preset: {
    occasion: "30 anni di amicizia",
    accent: "#C46A2B",
    kicker: "Trent'anni di noi · un Wrapt",
    bigNumberWord: "Trenta",
    copy: {
      coverDateSuffix: "— da una vita",
      coverCta: "tocca per iniziare ›",
      intro1: { big: "All'inizio", small: "eravamo due bambine e un banco di scuola." },
      intro2: { big: "E poi", small: "la vita ci ha portate lontano. Ma mai davvero." },
      intro3: { big: "E ora…", small: "trent'anni dopo, siamo ancora qui." },
      statDaysKicker: "In trent'anni",
      statDaysLead: "giorni di amicizia.",
      statDaysMini: ["ore al telefono", "risate", "segreti"],
      statOrbitsLead: "giri intorno al sole.\nSempre l'una accanto all'altra.",
      songsKicker: "La nostra colonna sonora",
      songsTitle: "Le nostre 5",
    },
  },
  design: {
    // Vivace e giocoso: terracotta + teal, font Poppins, firma in Caveat (scritto a mano).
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

  content: {
    recipient: "Chiara",
    birthDate: "settembre 1995",
    birthYear: 1995,
    turning: 30,
    songTitle: "Vorrei",
    songArtist: "Francesco Guccini",
    songUrl: "https://music.apple.com/it/album/vorrei/724308772?i=724309098&uo=4",
    songPreviewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/0f/9e/40/0f9e40bd-a6d3-5c15-51d8-72a0dd6dd502/mzaf_16750562670833508550.plus.aac.p.m4a",
    songTrackUrl: "https://music.apple.com/it/album/vorrei/724308772?i=724309098&uo=4",
    finalePhoto: px(35759084),
    years: [
      { age: 6, year: 1995, photo: px(3661452), memory: "Prima elementare. Tu avevi i pastelli giusti, io il posto accanto." },
      { age: 14, year: 2003, photo: px(12886948), memory: "Le medie, i diari segreti, la prima cotta raccontata fino all'alba." },
      { age: 20, year: 2009, photo: px(9612311), memory: "Università lontane. Le telefonate notturne non sono mai finite." },
      { age: 26, year: 2015, photo: px(2116230), memory: "Il tuo primo lavoro, il mio primo cuore spezzato. C'eravamo." },
      { age: 28, year: 2017, photo: px(5047002), memory: "Al tuo matrimonio piangevo più di te." },
      { age: 36, year: 2025, photo: px(37713507), memory: "Oggi. Stessa risata, stesso «hai un secondo?» che dura tre ore." },
    ],
    topSongs: [
      { title: "Vorrei", artist: "Francesco Guccini", note: "quella delle nostre serate", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/0f/9e/40/0f9e40bd-a6d3-5c15-51d8-72a0dd6dd502/mzaf_16750562670833508550.plus.aac.p.m4a", trackUrl: "https://music.apple.com/it/album/vorrei/724308772?i=724309098&uo=4" },
      { title: "Almeno tu nell'universo", artist: "Mia Martini", note: "" },
      { title: "La canzone del sole", artist: "Battisti", note: "" },
      { title: "Sally", artist: "Vasco Rossi", note: "" },
      { title: "Ti regalo un sorriso", artist: "Tiromancino", note: "" },
    ],
    letter:
      "Chiara,\n\ntrent'anni fa ci siamo sedute vicine per caso, e non ci siamo più alzate.\nAbbiamo cambiato città, lavori, amori — ma mai noi due.\n\nGrazie di esserci sempre. Anche quando non rispondo subito.\n\nLa tua amica di sempre,",
    signoff: "io",
  },
};

export const DEMOS = { diciottesimo, fidanzati, amiche };

/* Etichette per le card sulla landing */
export const DEMO_LIST = [
  { key: "diciottesimo", title: "18 anni", subtitle: "da mamma a figlia", emoji: "🎂" },
  { key: "fidanzati", title: "1 mese insieme", subtitle: "da fidanzati", emoji: "💌" },
  { key: "amiche", title: "30 anni", subtitle: "da amiche", emoji: "🎈" },
];
