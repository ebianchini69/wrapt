import React, { useState, useEffect, useMemo } from "react";
import { Pencil, Check, Download, Upload, Globe } from "lucide-react";
import { DEFAULTS } from "../utils/constants";
import { THEME_LIST, blankMoment } from "../product/themes";
import { resizeImage } from "../utils/media";

export default function Editor({ content, setContent, onClose, save, pub, publish }) {
  const upd = (patch) => setContent((c) => ({ ...c, ...patch }));
  const updYear = (i, key, val) => setContent((c) => {
    const years = c.years.slice();
    years[i] = { ...years[i], [key]: val };
    return { ...c, years };
  });
  const updSong = (i, key, val) => setContent((c) => {
    const ts = c.topSongs.slice();
    ts[i] = { ...ts[i], [key]: val };
    return { ...c, topSongs: ts };
  });
  // Momenti liberi: aggiungi/togli quante slide vuoi.
  const addMoment = () => setContent((c) => ({ ...c, years: [...(c.years || []), blankMoment()] }));
  const removeMoment = (i) => setContent((c) => ({ ...c, years: (c.years || []).filter((_, k) => k !== i) }));

  // "La canzone giusta": scrivi titolo+artista → il sistema trova il brano (iTunes)
  // con anteprima 30s. Niente link da incollare.
  const playPreview = (url) => { if (!url) return; try { const a = new Audio(url); a.play().catch(() => {}); } catch (e) { /* */ } };
  const findSong = async (q) => { try { const r = await fetch(`/api/song?q=${encodeURIComponent(q)}`); return r.ok ? await r.json() : null; } catch (e) { return null; } };
  const findMomentSong = async (k) => {
    const y = content.years[k]; const q = `${y.song || ""} ${y.artist || ""}`.trim(); if (!q) return;
    const d = await findSong(q);
    if (d && d.found) setContent((c) => { const years = c.years.slice(); years[k] = { ...years[k], song: d.name, artist: d.artist, previewUrl: d.previewUrl, trackUrl: d.trackUrl }; return { ...c, years }; });
  };
  const findMainSong = async () => {
    const q = `${content.songTitle || ""} ${content.songArtist || ""}`.trim(); if (!q) return;
    const d = await findSong(q);
    if (d && d.found) upd({ songTitle: d.name, songArtist: d.artist, songPreviewUrl: d.previewUrl, songTrackUrl: d.trackUrl });
  };
  const findTopSong = async (k) => {
    const t = content.topSongs[k]; const q = `${t.title || ""} ${t.artist || ""}`.trim(); if (!q) return;
    const d = await findSong(q);
    if (d && d.found) setContent((c) => { const ts = c.topSongs.slice(); ts[k] = { ...ts[k], title: d.name, artist: d.artist, previewUrl: d.previewUrl, trackUrl: d.trackUrl }; return { ...c, topSongs: ts }; });
  };
  // Top-5 dalle canzoni dei momenti (deduplica). shuffle=true → mescola e ne prende 5.
  const buildTop5 = (shuffle) => {
    const seen = new Set(); const all = [];
    for (const y of (content.years || [])) {
      const key = `${(y.song || "").toLowerCase()}|${(y.artist || "").toLowerCase()}`;
      if (y.song && !seen.has(key)) { seen.add(key); all.push({ title: y.song, artist: y.artist || "", note: "", previewUrl: y.previewUrl || "", trackUrl: y.trackUrl || "", spotifyUrl: y.spotifyUrl || "" }); }
    }
    if (shuffle) for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    const five = all.slice(0, 5);
    while (five.length < 5) five.push({ title: "", artist: "", note: "", previewUrl: "", trackUrl: "", spotifyUrl: "" });
    upd({ topSongs: five });
  };

  const onPhoto = async (i, file) => {
    if (!file) return;
    try { const url = await resizeImage(file); updYear(i, "photo", url); } catch (e) { /* */ }
  };

  // Link del regalo (per pubblica/copia): ?g=<id> dalla URL.
  const giftId = useMemo(() => { try { return new URLSearchParams(window.location.search).get("g"); } catch (e) { return null; } }, []);
  const giftLink = giftId ? `${window.location.origin}${window.location.pathname}?g=${giftId}` : "";
  const [copied, setCopied] = useState(false);
  const copyLink = async () => { try { await navigator.clipboard.writeText(giftLink); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch (e) { /* */ } };

  // Email prima del Pubblica: la chiediamo una volta (è il segnale d'intento che
  // conta + serve per ritrovare/gestire il regalo). PRIVACY: l'email NON va nel
  // blob pubblico del regalo — va in /api/lead (store separato). Nel contenuto
  // salviamo solo il flag hasOwnerEmail, così alle ripubblicazioni non la richiede.
  const [ownerEmail, setOwnerEmail] = useState("");
  const [gateOpen, setGateOpen] = useState(false);
  const [agree, setAgree] = useState(false); // Gate ②: informativa + responsabilità del link
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((ownerEmail || "").trim());
  const canPublish = emailOk && agree;
  const doPublish = () => {
    if (!canPublish) return;
    const email = (ownerEmail || "").trim();
    const marked = { ...content, hasOwnerEmail: true };  // niente email nel blob pubblico
    setContent(marked);
    try { fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, giftId }), keepalive: true }); } catch (e) { /* */ }
    try { fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event: "paywall_email" }), keepalive: true }); } catch (e) { /* */ }
    if (publish) publish(marked);
    setGateOpen(false);
  };
  const onPublishClick = () => {
    if (content.hasOwnerEmail) { if (publish) publish(content); return; }  // già lasciata: ripubblica diretto
    if (!gateOpen) { setGateOpen(true); return; }                          // prima volta: chiedi l'email + consenso
    if (canPublish) doPublish();
  };

  // FAKE DOOR in-flow (€19 "Scegli la tua grafica"): appare DOPO il Pubblica —
  // il momento di massimo coinvolgimento. Tutto finto: un tocco = un voto
  // (evento like_design), nessuna grafica viene davvero applicata.
  const FD_THEMES = [
    { name: "Oro di notte", c1: "#E7B24C", c2: "#1b1530" },
    { name: "Acquerello", c1: "#9fc5e8", c2: "#f3d9ea" },
    { name: "Polaroid", c1: "#f5f1e6", c2: "#4a443c" },
    { name: "Giardino", c1: "#2E7D75", c2: "#FBDFC1" },
    { name: "Neon morbido", c1: "#C0506E", c2: "#2a1f3d" },
  ];
  const [fdChoice, setFdChoice] = useState(null);
  const fdVote = (name) => {
    setFdChoice(name);
    try { fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event: "like_design", meta: { variant: name, where: "publish-flow" } }), keepalive: true }); } catch (e) { /* */ }
  };

  // Selfie ricevuti dal cloud (chi apre il regalo se ne fa uno nel finale)
  const [selfies, setSelfies] = useState([]);
  useEffect(() => {
    fetch("/api/selfie").then((r) => (r.ok ? r.json() : { selfies: [] }))
      .then((d) => setSelfies(d.selfies || [])).catch(() => {});
  }, []);

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "wrapt-backup.json";
    a.click();
  };

  const importJSON = async (file) => {
    if (!file) return;
    try { const txt = await file.text(); const st = JSON.parse(txt); setContent({ ...DEFAULTS, ...st }); } catch (e) { /* */ }
  };

  return (
    <div className="editor">
      <div className="ed-head">
        <span><Pencil size={15} /> Personalizza il regalo</span>
        <button onClick={onClose}><Check size={15} /> Fatto</button>
      </div>
      <div style={{ padding: "14px 16px", background: pub === "saved" ? "#E6F2E9" : pub === "err" ? "#F7E5E0" : "#F3ECDD", borderBottom: "1px solid rgba(33,30,24,0.12)", display: "flex", flexDirection: "column", gap: 10, fontFamily: "'Archivo', system-ui, sans-serif" }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <button onClick={onPublishClick} disabled={pub === "saving"}
            style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "#2E5A41", color: "#FFF8EC", border: "none", borderRadius: 999, padding: "10px 18px", fontWeight: 700, fontSize: 14, letterSpacing: ".3px", cursor: pub === "saving" ? "default" : "pointer", opacity: pub === "saving" ? 0.6 : 1 }}>
            <Globe size={15} /> {pub === "saving" ? "pubblicazione…" : pub === "saved" ? "Ripubblica" : "Pubblica e ottieni il link"}
          </button>
          {giftLink && (
            <a href={giftLink} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#211E18", textDecoration: "none", fontWeight: 700, fontSize: 13, border: "1px solid rgba(33,30,24,0.2)", borderRadius: 999, padding: "9px 14px" }}>👁 Anteprima</a>
          )}
        </div>
        {gateOpen && !content.hasOwnerEmail && (
          <div style={{ background: "#fff", borderRadius: 10, padding: "12px 12px 13px", border: "1px solid rgba(33,30,24,0.16)", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#211E18" }}>📧 Lascia la tua email per pubblicare</div>
            <div style={{ fontSize: 12, color: "#7C7565", lineHeight: 1.45 }}>Ti serve per ritrovare e gestire il tuo regalo. La usiamo solo per questo.</div>
            <input type="email" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && canPublish && doPublish()} placeholder="la-tua@email.it" autoFocus
              style={{ width: "100%", border: "1px solid rgba(33,30,24,0.2)", borderRadius: 8, padding: "10px 12px", fontSize: 14, fontFamily: "inherit", color: "#211E18" }} />
            <label style={{ display: "flex", gap: 9, alignItems: "flex-start", cursor: "pointer" }}>
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 2, width: 17, height: 17, accentColor: "#2E5A41", flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: "#5f5950", lineHeight: 1.45 }}>
                Ho letto l'<a href="/privacy.html" target="_blank" rel="noreferrer" style={{ color: "#2E5A41", fontWeight: 700 }}>informativa privacy</a> e capisco che, una volta condiviso il link, la diffusione è una <b>mia responsabilità</b>.
              </span>
            </label>
            <button onClick={doPublish} disabled={!canPublish}
              style={{ alignSelf: "flex-start", background: canPublish ? "#2E5A41" : "#B9C4BC", color: "#FFF8EC", border: "none", borderRadius: 8, padding: "10px 16px", fontWeight: 700, fontSize: 14, cursor: canPublish ? "pointer" : "default", fontFamily: "inherit" }}>
              ✓ Pubblica
            </button>
          </div>
        )}
        {pub === "saved" && giftLink ? (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", background: "#fff", borderRadius: 10, padding: "8px 10px", border: "1px solid rgba(33,30,24,0.14)" }}>
            <input readOnly value={giftLink} onFocus={(e) => e.target.select()} style={{ flex: "1 1 180px", border: "none", outline: "none", fontSize: 12.5, color: "#211E18", background: "transparent" }} />
            <button onClick={copyLink} style={{ background: "#211E18", color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", fontSize: 13 }}>{copied ? "✓ copiato" : "📋 Copia il link"}</button>
          </div>
        ) : null}
        {pub === "saved" && (
          <div style={{ background: "#fff", borderRadius: 10, padding: "12px 14px", border: "1px dashed rgba(33,30,24,0.3)" }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#211E18" }}>🎨 In arrivo: scegli la tua grafica</div>
            {fdChoice ? (
              <div style={{ fontSize: 12.5, color: "#2E5A41", fontWeight: 700, marginTop: 6, lineHeight: 1.45 }}>
                «{fdChoice}» segnato 👍 Grazie! Ci stiamo lavorando — il tuo voto ci aiuta a costruire la grafica giusta.
              </div>
            ) : (
              <>
                <div style={{ fontSize: 12, color: "#7C7565", marginTop: 3, lineHeight: 1.45 }}>
                  5 versioni a tema per il tuo regalo. Quale sceglieresti? Un tocco = un voto.
                </div>
                <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 9 }}>
                  {FD_THEMES.map((t) => (
                    <button key={t.name} onClick={() => fdVote(t.name)}
                      style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "#FBF7F0", border: "1px solid rgba(33,30,24,0.18)", borderRadius: 999, padding: "7px 13px", fontSize: 12.5, fontWeight: 700, color: "#211E18", cursor: "pointer", fontFamily: "inherit" }}>
                      <span style={{ width: 14, height: 14, borderRadius: "50%", background: `linear-gradient(135deg, ${t.c1} 50%, ${t.c2} 50%)`, border: "1px solid rgba(0,0,0,0.12)", flexShrink: 0 }} />
                      {t.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        <span style={{ fontSize: 12, fontWeight: 600, color: pub === "err" ? "#B23A1E" : "#7C7565" }}>
          {pub === "err" ? "⚠ pubblicazione non riuscita (lo storage cloud non è ancora attivo)."
            : pub === "saved" ? "✓ Online! Copia il link e regalalo — si apre da qualsiasi telefono."
            : "Pubblica per ottenere il link del regalo da condividere."}
        </span>
      </div>
      <div className="ed-scroll">
        {selfies.length > 0 && (
          <div className="ed-sec">
            <h4>📸 Selfie ricevuti ({selfies.length})</h4>
            <div className="ed-selfies">
              {selfies.map((sf, k) => (
                <a key={k} href={sf.url} target="_blank" rel="noreferrer"><img src={sf.url} alt="selfie" loading="lazy" /></a>
              ))}
            </div>
          </div>
        )}

        <p className="ed-note">Le modifiche si salvano da sole su questo dispositivo {save === "saved" && "✓"}. Per ogni anno puoi <b>caricare una foto</b> dal dispositivo, oppure <b>incollare un link</b> a un video Google Drive / YouTube / Vimeo. Per i video su Drive: Condividi → «Chiunque abbia il link». Fai un backup in fondo per sicurezza.</p>

        <div className="ed-sec">
          <h4>🎨 Occasione &amp; tema</h4>
          <p className="ed-note" style={{ marginBottom: 12 }}>Scegli l'occasione: cambia <b>colori, font e simbolo</b> del regalo. La scelta si applica subito.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {THEME_LIST.map((t) => {
              const sel = content.theme === t.key;
              return (
                <button type="button" key={t.key} onClick={() => upd({ theme: t.key })}
                  style={{ flex: "1 1 150px", textAlign: "left", cursor: "pointer", background: "#fff", borderRadius: 12, padding: "12px 14px", font: "inherit", border: sel ? `2px solid ${t.accent}` : "1px solid rgba(33,30,24,0.15)", boxShadow: sel ? `0 0 0 3px ${t.accent}22` : "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 22 }}>{t.emoji}</span>
                    <span style={{ width: 12, height: 12, borderRadius: "50%", background: t.accent, display: "inline-block" }} />
                  </div>
                  <div style={{ fontWeight: 700, color: "#211E18", marginTop: 6, fontSize: 14 }}>{t.label}</div>
                  <div style={{ fontSize: 12, color: "#7C7565" }}>{t.sub}</div>
                  {sel && <div style={{ fontSize: 11, color: t.accent, fontWeight: 700, marginTop: 4 }}>✓ scelto</div>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="ed-sec">
          <h4>Generali</h4>
          <label>Nome (a chi è dedicato)<input value={content.recipient} onChange={(e) => upd({ recipient: e.target.value })} /></label>
          <label>Data o periodo (es. «1989 → 2026» oppure «12 marzo 2008»)<input value={content.birthDate} onChange={(e) => upd({ birthDate: e.target.value })} /></label>
          <label>Numero per le statistiche — anni insieme / anni che compie (es. 30)<input type="number" min="0" value={content.turning ?? 0} onChange={(e) => upd({ turning: Number(e.target.value) || 0 })} /></label>
          <h4 style={{ marginTop: 16 }}>Canzone principale</h4>
          <div className="ed-songrow" style={{ flexWrap: "wrap" }}>
            <input placeholder="titolo" value={content.songTitle || ""} onChange={(e) => upd({ songTitle: e.target.value })} />
            <input placeholder="artista" value={content.songArtist || ""} onChange={(e) => upd({ songArtist: e.target.value })} />
            <button type="button" onClick={findMainSong} style={{ flexShrink: 0, background: "#2E5A41", color: "#FFF8EC", border: "none", borderRadius: 8, padding: "9px 14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", fontSize: 13 }}>🔍 Trova</button>
          </div>
          {content.songPreviewUrl ? (
            <div style={{ fontSize: 12.5, color: "#2E5A41", display: "flex", gap: 10, alignItems: "center", marginTop: 6, flexWrap: "wrap" }}>
              <span>✓ <b>{content.songTitle}</b> — {content.songArtist}</span>
              <button type="button" onClick={() => playPreview(content.songPreviewUrl)} style={{ background: "none", border: "1px solid #2E5A41", color: "#2E5A41", borderRadius: 999, padding: "3px 10px", cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>▶ ascolta</button>
            </div>
          ) : null}
        </div>

        <div className="ed-sec">
          <h4>Lettera finale</h4>
          <textarea rows={7} value={content.letter} onChange={(e) => upd({ letter: e.target.value })} />
          <label>Firma<input value={content.signoff} onChange={(e) => upd({ signoff: e.target.value })} /></label>
        </div>

        <div className="ed-sec">
          <h4>I momenti — una foto e un ricordo (aggiungi quanti ne vuoi)</h4>
          <p className="ed-note" style={{ marginBottom: 12 }}>Ogni momento è una slide. Scrivi tu l'<b>anno/numero</b> (grande) e il <b>titolo</b> (es. «1989» · «dove è iniziato tutto»). Aggiungi o togli quanti momenti vuoi: 5, 10, 18…</p>
          {content.years.map((y, k) => (
            <div className="ed-year" key={k}>
              <div className="ed-yhead">
                <b>Momento {k + 1}</b>
                <button type="button" onClick={() => removeMoment(k)} style={{ marginLeft: "auto", background: "none", border: "none", color: "#B23A1E", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>× rimuovi</button>
              </div>
              <div className="ed-yrow">
                <label className="ed-photobtn">
                  {y.photo ? <img src={y.photo} alt="" /> : <span className="ed-ph"><Upload size={16} /></span>}
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => onPhoto(k, e.target.files[0])} />
                </label>
                <div className="ed-yfields">
                  <div className="ed-songrow" style={{ flexWrap: "wrap" }}>
                    <input placeholder="anno o numero (es. 1989)" value={y.big || ""} onChange={(e) => updYear(k, "big", e.target.value)} style={{ flex: "0 0 130px" }} />
                    <input placeholder="titolo del momento (es. «il primo viaggio»)" value={y.label || ""} onChange={(e) => updYear(k, "label", e.target.value)} style={{ flex: "1 1 160px" }} />
                  </div>
                  <textarea rows={2} placeholder="il ricordo di questo momento" value={y.memory || ""} onChange={(e) => updYear(k, "memory", e.target.value)} />
                  <input className="ed-media" placeholder="oppure incolla un link Drive / YouTube / Vimeo (video o foto)" value={y.mediaUrl || ""} onChange={(e) => updYear(k, "mediaUrl", e.target.value)} />
                  <div className="ed-songrow" style={{ flexWrap: "wrap" }}>
                    <input placeholder="canzone" value={y.song || ""} onChange={(e) => updYear(k, "song", e.target.value)} />
                    <input placeholder="artista" value={y.artist || ""} onChange={(e) => updYear(k, "artist", e.target.value)} />
                    <button type="button" onClick={() => findMomentSong(k)} style={{ flexShrink: 0, background: "#2E5A41", color: "#FFF8EC", border: "none", borderRadius: 8, padding: "9px 14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", fontSize: 13 }}>🔍 Trova</button>
                  </div>
                  {y.previewUrl ? (
                    <div style={{ fontSize: 12.5, color: "#2E5A41", display: "flex", gap: 10, alignItems: "center", marginTop: 6, flexWrap: "wrap" }}>
                      <span>✓ <b>{y.song}</b> — {y.artist}</span>
                      <button type="button" onClick={() => playPreview(y.previewUrl)} style={{ background: "none", border: "1px solid #2E5A41", color: "#2E5A41", borderRadius: 999, padding: "3px 10px", cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>▶ ascolta</button>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
          <button type="button" onClick={addMoment} style={{ marginTop: 8, background: "#2E5A41", color: "#FFF8EC", border: "none", borderRadius: 999, padding: "11px 18px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>+ Aggiungi momento</button>
        </div>

        <div className="ed-sec">
          <h4>Le 5 canzoni del cuore</h4>
          <p className="ed-note" style={{ marginBottom: 12 }}>Componile in automatico dalle canzoni dei momenti, oppure scrivile a mano. Saranno la classifica finale.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
            <button type="button" onClick={() => buildTop5(false)} style={{ background: "#2E5A41", color: "#FFF8EC", border: "none", borderRadius: 999, padding: "10px 16px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>✨ Compila dalle mie canzoni</button>
            <button type="button" onClick={() => buildTop5(true)} style={{ background: "#fff", color: "#211E18", border: "1px solid rgba(33,30,24,0.2)", borderRadius: 999, padding: "10px 16px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>🔀 mescola</button>
          </div>
          {content.topSongs.map((t, k) => (
            <div key={k}>
              <div className="ed-songrow" style={{ flexWrap: "wrap", alignItems: "center" }}>
                <span className="ed-rank">{k + 1}</span>
                <input placeholder="titolo" value={t.title} onChange={(e) => updSong(k, "title", e.target.value)} />
                <input placeholder="artista" value={t.artist} onChange={(e) => updSong(k, "artist", e.target.value)} />
                <button type="button" onClick={() => findTopSong(k)} style={{ flexShrink: 0, background: "#2E5A41", color: "#FFF8EC", border: "none", borderRadius: 8, padding: "9px 12px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", fontSize: 13 }}>🔍</button>
              </div>
              {t.previewUrl ? (
                <div style={{ fontSize: 12.5, color: "#2E5A41", display: "flex", gap: 10, alignItems: "center", margin: "4px 0 8px 26px", flexWrap: "wrap" }}>
                  <span>✓ <b>{t.title}</b> — {t.artist}</span>
                  <button type="button" onClick={() => playPreview(t.previewUrl)} style={{ background: "none", border: "1px solid #2E5A41", color: "#2E5A41", borderRadius: 999, padding: "3px 10px", cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>▶</button>
                </div>
              ) : null}
            </div>
          ))}
          <label style={{ marginTop: 10 }}>Link playlist completa (facoltativo, compare sotto le 5)<input value={content.playlistUrl || ""} onChange={(e) => upd({ playlistUrl: e.target.value })} placeholder="https://open.spotify.com/playlist/..." /></label>
        </div>

        <div className="ed-sec ed-backup">
          <h4>Backup</h4>
          <div className="ed-bkrow">
            <button onClick={exportJSON}><Download size={14} /> Esporta</button>
            <label className="ed-import"><Upload size={14} /> Importa<input type="file" accept="application/json" style={{ display: "none" }} onChange={(e) => importJSON(e.target.files[0])} /></label>
          </div>
        </div>
      </div>
    </div>
  );
}
