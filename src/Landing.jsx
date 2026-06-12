/* ============================================================================
   LANDING — pagina di acquisizione lead (Fase 0 del prodotto)
   ----------------------------------------------------------------------------
   Scopo: raccontare il prodotto e portare al form "registrati e carica" per
   MISURARE quante persone sono interessate, PRIMA di costruire l'app vera.
   I regali, per ora, li monta Elena a mano (modello concierge).

   Due cose da cambiare facilmente:
     • BRAND     → il nome (oggi provvisorio).
     • FORM_URL  → il link del Google Form (oggi "#": il bottone non porta
                   ancora da nessuna parte finché non incolli il link).
   ========================================================================== */

import { useState } from "react";
import { DEMO_LIST } from "./demos.js";

// Nome provvisorio del prodotto — cambia solo questa riga quando lo decidi.
const BRAND = "Wrapt";

// Google Form di acquisizione lead (Nome, Cognome, Email — tutte obbligatorie).
// Le risposte arrivano nel foglio Google collegato al form.
const FORM_URL = "https://forms.gle/7mSXZutZVgnPHPoE9";

const ACCENT = "#C0506E"; // bordeaux/rosa (lo stesso del preset "anniversario")
const CREAM = "#FBF7F0";
const INK = "#2B2430";
const MUTE = "#7A6E78";

/* ----- Prezzo: lancio una-tantum, per tutto il regalo ----------------------
   Il bottone «Festeggia con noi — €9» porta al configuratore (/?crea). Durante
   il soft launch contiamo OGNI click su quel bottone (evento `unlock_click`,
   vedi track()) per misurare l'intento d'acquisto reale — il dato che conta —
   prima ancora di collegare un checkout vero. */
const PRICE = "9"; // prezzo di lancio una-tantum, in €

// Misurazione del soft launch. Due binari:
//   1) ping a un analytics esterno (Plausible/GA) SE presente — opzionale;
//   2) POST sempre al nostro contatore /api/track (blob su Vercel), così il dato
//      che conta davvero — i click su «€9» — viene registrato anche senza
//      analytics. Fire-and-forget: non blocca e non rompe mai la UI.
function track(event, props) {
  try {
    if (typeof window !== "undefined") {
      if (window.plausible) window.plausible(event, props ? { props } : undefined);
      else if (window.gtag) window.gtag("event", event, props || {});
    }
  } catch { /* analytics esterno è opzionale */ }
  try {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, meta: props || null }),
      keepalive: true,
    }).catch(() => {});
  } catch { /* il conteggio non deve mai rompere la pagina */ }
}

function Step({ n, title, text }) {
  return (
    <div style={{ flex: "1 1 240px", maxWidth: 320, textAlign: "left" }}>
      <div
        style={{
          width: 40, height: 40, borderRadius: 999,
          background: ACCENT, color: "#fff", fontWeight: 700,
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 14, fontSize: 18,
        }}
      >
        {n}
      </div>
      <h3 style={{ margin: "0 0 6px", fontSize: 20, color: INK }}>{title}</h3>
      <p style={{ margin: 0, color: MUTE, lineHeight: 1.5 }}>{text}</p>
    </div>
  );
}

// Elenco di voci con spunta — usato dalle card del prezzo.
function Feats({ items, color }) {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
      {items.map((t, i) => (
        <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", color: INK, lineHeight: 1.45 }}>
          <span style={{ color, fontWeight: 800, flexShrink: 0 }}>✓</span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/* Una card "fake door": idea futura che NON è ancora costruita. Misura
   l'interesse con un 👍 (evento `interest_like`) + email FACOLTATIVA
   (evento `interest_email`). Nessun obbligo: il valore è il segnale, non la mail. */
function FakeDoor({ tierKey, title, price, sub, feats }) {
  const [liked, setLiked] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const toggleLike = () => {
    setLiked((v) => {
      if (!v) track(`like_${tierKey}`, { tier: tierKey });   // nome-evento col tier → contato a parte
      return !v;
    });
  };
  const sendEmail = () => {
    if (!email.trim() || sent) return;
    track(`email_${tierKey}`, { tier: tierKey });             // conteggio non-PII (meta nel blob pubblico)
    // l'email vera va nello store privato /api/lead (mai servito a chi apre un regalo)
    try { fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), giftId: `fd-${tierKey}` }), keepalive: true }); } catch (e) { /* */ }
    setSent(true);
  };
  return (
    <div style={{ flex: "1 1 280px", maxWidth: 320, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: "26px 22px", display: "flex", flexDirection: "column", textAlign: "left" }}>
      <span style={{ alignSelf: "flex-start", fontSize: 11, fontWeight: 800, letterSpacing: 0.5, textTransform: "uppercase", padding: "4px 11px", borderRadius: 999, marginBottom: 14, background: "rgba(255,255,255,0.08)", color: "#9a8fa0", border: "1px solid rgba(255,255,255,0.15)" }}>In arrivo</span>
      <div style={{ fontSize: 19, fontWeight: 800, marginBottom: 10, color: "#fff" }}>{title}</div>
      <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1, color: "#fff" }}>€{price}</div>
      <div style={{ color: "#cdbfca", fontSize: 13.5, marginTop: 6 }}>{sub}</div>
      <ul style={{ listStyle: "none", padding: 0, margin: "18px 0 0", display: "flex", flexDirection: "column", gap: 9, flex: 1 }}>
        {feats.map((f, i) => (
          <li key={i} style={{ display: "flex", gap: 9, fontSize: 14, lineHeight: 1.4, color: "#efe9ee" }}>
            <span style={{ color: ACCENT, fontWeight: 800 }}>✓</span> {f}
          </li>
        ))}
      </ul>
      <button onClick={toggleLike} style={{ marginTop: 20, width: "100%", background: liked ? ACCENT : "rgba(255,255,255,0.06)", border: `1px solid ${liked ? ACCENT : "rgba(255,255,255,0.18)"}`, color: "#fff", fontWeight: 700, fontSize: 15, padding: 13, borderRadius: 12, cursor: "pointer" }}>
        {liked ? "👍 Ti avviseremo!" : "👍 Mi interessa"}
      </button>
      {sent ? (
        <div style={{ fontSize: 12.5, color: ACCENT, marginTop: 10, textAlign: "center", fontWeight: 700 }}>Grazie! Ti scriveremo qui. 💌</div>
      ) : (
        <>
          <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendEmail()} placeholder="email (facoltativa)" style={{ flex: 1, background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, padding: "10px 12px", color: "#fff", fontSize: 13 }} />
            <button onClick={sendEmail} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.25)", color: "#cdbfca", borderRadius: 10, padding: "0 12px", cursor: "pointer", fontSize: 13 }}>ok</button>
          </div>
          <div style={{ fontSize: 11.5, color: "#9a8fa0", marginTop: 7, textAlign: "center" }}>Lasciala solo se vuoi essere avvisata. Nessun obbligo.</div>
        </>
      )}
    </div>
  );
}

// Sezione finale SCURA: prezzi a 3 — €9 (attivo, gratis primi 100) + 2 fake door.
function Pricing() {
  return (
    <section style={{ background: INK, color: "#fff" }}>
      <div className="wrap" style={{ padding: "60px 22px", textAlign: "center" }}>
        <h2 style={{ fontSize: 30, margin: "0 0 8px", color: "#fff" }}>Quanto costa</h2>
        <p style={{ color: "#cdbfca", maxWidth: 560, margin: "0 auto 40px", lineHeight: 1.55 }}>
          Un prezzo per il regalo di oggi. E due idee per il futuro: dicci se ti piacciono — le costruiamo se c'è interesse.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center", alignItems: "stretch" }}>

          {/* €9 ATTIVO — gratis per i primi 100 */}
          <div style={{ flex: "1 1 280px", maxWidth: 320, background: "rgba(192,80,110,0.08)", border: `2px solid ${ACCENT}`, borderRadius: 20, padding: "26px 22px", display: "flex", flexDirection: "column", textAlign: "left", boxShadow: "0 14px 40px rgba(192,80,110,0.25)" }}>
            <span style={{ alignSelf: "flex-start", fontSize: 11, fontWeight: 800, letterSpacing: 0.5, textTransform: "uppercase", padding: "4px 11px", borderRadius: 999, marginBottom: 14, background: ACCENT, color: "#fff" }}>Disponibile ora</span>
            <div style={{ fontSize: 19, fontWeight: 800, marginBottom: 10, color: "#fff" }}>Il regalo completo</div>
            <div>
              <span style={{ fontSize: 20, color: "#9a8fa0", textDecoration: "line-through", fontWeight: 700 }}>€{PRICE}</span>{" "}
              <span style={{ fontSize: 46, fontWeight: 800, lineHeight: 1, color: "#fff" }}>GRATIS</span>
            </div>
            <div style={{ color: "#cdbfca", fontSize: 13.5, marginTop: 6 }}>per i primi <b style={{ color: "#fff" }}>100</b> · poi €{PRICE}, una volta sola</div>
            <ul style={{ listStyle: "none", padding: 0, margin: "18px 0 0", display: "flex", flexDirection: "column", gap: 9, flex: 1 }}>
              {["Tutte le slide: foto, video, ricordi", "La musica del regalo", "Link privato da regalare"].map((f, i) => (
                <li key={i} style={{ display: "flex", gap: 9, fontSize: 14, lineHeight: 1.4, color: "#efe9ee" }}>
                  <span style={{ color: ACCENT, fontWeight: 800 }}>✓</span> {f}
                </li>
              ))}
            </ul>
            <a href="/?crea" onClick={() => track("unlock_click", { price: PRICE, where: "pricing" })} style={{ marginTop: 20, display: "block", textAlign: "center", background: ACCENT, color: "#fff", fontWeight: 700, fontSize: 16, padding: 14, borderRadius: 12, textDecoration: "none" }}>
              Festeggia con noi →
            </a>
          </div>

          <FakeDoor tierKey="design" title="Scegli il tuo design" price="19" sub="il regalo, su misura" feats={["Palette e temi premium", "Font alternativi", "Trattamento foto su misura"]} />
          <FakeDoor tierKey="lifetime" title="Lifetime" price="39" sub="regali illimitati, per sempre" feats={["Crea quanti regali vuoi", "Tutti i design premium inclusi", "Paghi una volta, per sempre"]} />
        </div>
        <p style={{ textAlign: "center", color: "#9a8fa0", fontSize: 12.5, marginTop: 34 }}>
          I 👍 e le email opzionali servono solo a capire dove c'è interesse — prima di costruire.
        </p>
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <div style={{ background: CREAM, color: INK, minHeight: "100svh", fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" }}>
      <style>{`
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        .wrap { max-width: 920px; margin: 0 auto; padding: 0 22px; }
        .hero-title { font-size: 46px; line-height: 1.08; letter-spacing: -0.5px; }
        @media (max-width: 700px) { .hero-title { font-size: 33px; } }
      `}</style>

      {/* barra in alto: wordmark */}
      <div className="wrap" style={{ paddingTop: 26, paddingBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: -0.3 }}>{BRAND}</span>
        <span style={{ fontSize: 12, color: MUTE, border: `1px solid ${ACCENT}33`, padding: "2px 8px", borderRadius: 999 }}>
          regali che si ricordano
        </span>
      </div>

      {/* HERO — il primo invito è GUARDARE la demo (così su mobile vedono subito il prodotto) */}
      <section className="wrap" style={{ paddingTop: 36, paddingBottom: 18, textAlign: "center" }}>
        <p style={{ color: ACCENT, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", fontSize: 13, margin: "0 0 14px" }}>
          Compleanni · Anniversari · Amicizie
        </p>
        <h1 className="hero-title" style={{ margin: "0 auto 18px", maxWidth: 720, color: INK }}>
          Il regalo che si guarda come una storia.<br />E non si dimentica.
        </h1>
        <p style={{ fontSize: 19, color: MUTE, lineHeight: 1.55, maxWidth: 600, margin: "0 auto 28px" }}>
          Una foto e una canzone per ogni anno, i vostri ricordi, un finale che emoziona.
          Si sfoglia col dito, come una storia.
        </p>
        <a href="#esempi" style={{ display: "inline-block", background: ACCENT, color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: 19, padding: "18px 34px", borderRadius: 999, boxShadow: "0 10px 24px rgba(192,80,110,0.35)" }}>
          Guarda la demo →
        </a>
        <p style={{ fontSize: 13, color: MUTE, marginTop: 14 }}>
          30 secondi · si sfoglia col dito, dal telefono
        </p>
      </section>

      {/* ESEMPI — subito sotto l'hero: il mobile li vede senza scrollare molto */}
      <section id="esempi" style={{ background: "#fff" }}>
        <div className="wrap" style={{ padding: "20px 22px 44px", textAlign: "center" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center" }}>
            {DEMO_LIST.map((d) => (
              <a
                key={d.key}
                href={`/?demo=${d.key}`}
                onClick={() => track("demo_open", { demo: d.key })}
                style={{
                  flex: "1 1 200px", maxWidth: 260, textDecoration: "none",
                  background: CREAM, border: `1px solid ${ACCENT}22`, borderRadius: 18,
                  padding: "26px 18px", color: INK,
                  boxShadow: "0 8px 22px rgba(0,0,0,0.06)",
                }}
              >
                <div style={{ fontSize: 34, marginBottom: 10 }}>{d.emoji}</div>
                <div style={{ fontSize: 21, fontWeight: 800, lineHeight: 1.1 }}>{d.title}</div>
                <div style={{ fontSize: 14, color: MUTE, marginTop: 4 }}>{d.subtitle}</div>
                <div style={{ marginTop: 16, display: "inline-block", color: ACCENT, fontWeight: 700, fontSize: 14 }}>
                  Guarda la demo →
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* CREA IL TUO — l'invito principale: costruisci il tuo Wrapped (configuratore) */}
      <section style={{ background: INK, color: "#fff" }}>
        <div className="wrap" style={{ padding: "56px 22px", textAlign: "center" }}>
          <h2 style={{ fontSize: 28, margin: "0 0 14px", color: "#fff" }}>Festeggia con noi</h2>
          <p style={{ color: "#cdbfca", maxWidth: 520, margin: "0 auto 28px", lineHeight: 1.55 }}>
            Scegli l'occasione, metti foto, canzoni e ricordi e crea il tuo Wrapt. €{PRICE} una volta sola, per tutto il regalo.
          </p>
          <a href="/?crea" onClick={() => track("unlock_click", { price: PRICE, where: "hero_cta" })} style={{ display: "inline-block", background: ACCENT, color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: 19, padding: "18px 34px", borderRadius: 999, boxShadow: "0 10px 24px rgba(192,80,110,0.35)" }}>
            Festeggia con noi →
          </a>
        </div>
      </section>

      {/* COME FUNZIONA */}
      <section className="wrap" style={{ padding: "52px 22px" }}>
        <h2 style={{ textAlign: "center", fontSize: 28, margin: "0 0 36px", color: INK }}>Come funziona</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 28, justifyContent: "center" }}>
          <Step n={1} title="Carichi i ricordi" text="Foto, canzoni del cuore e qualche frase. Tutto da un semplice modulo, in pochi minuti." />
          <Step n={2} title="Ci pensa l'app" text="Tu metti i ricordi, al resto pensa l'app: una slide per ogni anno, con musica e parole." />
          <Step n={3} title="Ricevi il link" text="Un link privato da regalare. Si apre dal telefono come una piccola storia da guardare insieme." />
        </div>
      </section>

      {/* PREZZO — gratis per costruire, €9 una-tantum per sbloccare la musica */}
      <Pricing />

      {/* FOOTER */}
      <footer className="wrap" style={{ padding: "26px 22px 40px", textAlign: "center", color: MUTE, fontSize: 12.5, lineHeight: 1.6 }}>
        <p style={{ margin: "0 0 6px" }}>
          Hai trovato un problema o hai un'idea? <a href={FORM_URL} target="_blank" rel="noreferrer" style={{ color: ACCENT, fontWeight: 700 }}>Scrivici →</a>
        </p>
        <p style={{ margin: 0, opacity: 0.7 }}>“{BRAND}” è un nome provvisorio · progetto in fase di test</p>
      </footer>

    </div>
  );
}
