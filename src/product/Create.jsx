import { useState } from "react";
import { THEME_LIST, blankContent } from "./themes";
import { newGiftId, saveGift } from "./store";

/* ============================================================================
   CREATE — schermata "crea un nuovo Wrapped" (rotta ?crea).
   Scegli l'occasione → genera un ID nuovo → salva un regalo VUOTO con quel tema
   → apre l'editor su /?g=<id>&modifica. Stile scuro e neutro (è il "backend").
   ========================================================================== */
export default function Create() {
  const [busy, setBusy] = useState(false);
  // Gate ① — consenso PRIMA di compilare: senza la spunta non si crea il regalo.
  const [consent, setConsent] = useState(false);

  const start = async (themeKey) => {
    if (busy || !consent) return;
    setBusy(true);
    const id = newGiftId();
    await saveGift(id, blankContent(themeKey));
    window.location.href = `${window.location.pathname}?g=${id}&modifica`;
  };

  return (
    <div style={{ minHeight: "100svh", background: "radial-gradient(120% 80% at 50% 0%, #232026 0%, #16141a 60%, #0e0c12 100%)", color: "#F4EFE9", fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ maxWidth: 720, width: "100%", textAlign: "center" }}>
        <p style={{ color: "#C9B7C6", fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", fontSize: 12, margin: "0 0 10px" }}>Crea il tuo Wrapt</p>
        <h1 style={{ fontSize: 34, lineHeight: 1.1, margin: "0 0 12px" }}>Per quale occasione?</h1>
        <p style={{ color: "#A89BA6", margin: "0 auto 16px", maxWidth: 460, lineHeight: 1.5 }}>
          Scegli e parti: poi metti foto, canzoni e ricordi.
        </p>
        <p style={{ margin: "0 auto 3px", fontSize: 23, fontWeight: 800, color: "#F4EFE9" }}>
          🎉 <span style={{ color: "#C0506E" }}>Gratis</span> per i primi 100
        </p>
        <p style={{ color: "#8E8190", fontSize: 13.5, margin: "0 auto 30px" }}>
          poi €9 a regalo
        </p>

        {/* Gate ① — consenso d'ingresso (storage UE). Senza spunta, le card sono spente. */}
        <label style={{ display: "flex", gap: 11, alignItems: "flex-start", textAlign: "left", maxWidth: 470, margin: "0 auto 22px", background: "rgba(255,255,255,0.04)", border: `1px solid ${consent ? "#C0506E" : "rgba(255,255,255,0.14)"}`, borderRadius: 12, padding: "13px 15px", cursor: "pointer" }}>
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ marginTop: 3, width: 18, height: 18, accentColor: "#C0506E", flexShrink: 0 }} />
          <span style={{ fontSize: 13.5, color: "#C9B7C6", lineHeight: 1.5 }}>
            Le foto e i ricordi che aggiungi vengono salvati su <b style={{ color: "#F4EFE9" }}>Vercel, server in Unione Europea</b>, solo per creare e mostrarti il tuo regalo. Puoi chiederne la cancellazione quando vuoi. Ho letto e accetto l'<a href="/privacy.html" target="_blank" rel="noreferrer" style={{ color: "#E08CA4" }}>informativa privacy</a>.
          </span>
        </label>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
          {THEME_LIST.map((t) => (
            <button
              key={t.key}
              type="button"
              disabled={busy || !consent}
              onClick={() => start(t.key)}
              title={!consent ? "Spunta il consenso qui sopra per iniziare" : undefined}
              style={{
                flex: "1 1 200px", maxWidth: 230, cursor: (busy || !consent) ? "not-allowed" : "pointer",
                background: "rgba(255,255,255,0.04)", color: "#F4EFE9", textAlign: "left",
                border: `1px solid ${t.accent}55`, borderRadius: 16, padding: "20px 18px",
                font: "inherit", opacity: (busy || !consent) ? 0.45 : 1,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <span style={{ fontSize: 28 }}>{t.emoji}</span>
                <span style={{ width: 14, height: 14, borderRadius: "50%", background: t.accent, display: "inline-block" }} />
              </div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{t.label}</div>
              <div style={{ fontSize: 13, color: "#A89BA6", marginTop: 4 }}>{t.sub}</div>
              <div style={{ marginTop: 14, color: t.accent, fontWeight: 700, fontSize: 14 }}>
                {busy ? "…" : "Inizia →"}
              </div>
            </button>
          ))}
        </div>

        <p style={{ marginTop: 28 }}>
          <a href={window.location.pathname} style={{ color: "#A89BA6", fontSize: 13 }}>← torna alla home</a>
        </p>
      </div>
    </div>
  );
}
