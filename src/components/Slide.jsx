import React, { useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { parseMedia, itNum } from "../utils/media";
import { PRESET } from "../preset";
import Daisy from "./Daisy";
import Hearts from "./Hearts";
import Embrace from "./Embrace";
import SelfieCapture from "./SelfieCapture";

/* Direzione "Grafico": crema + ocra + verde bosco, Archivo grande e grassetto. */
/* I colori/font NON sono più fissi: leggono le variabili CSS impostate sullo
   .stage (in App.jsx). Così ogni demo può avere la sua palette e i suoi font,
   mentre i regali senza tema usano i default del :root (in styles.css). */
const G = {
  text: "var(--text)", muted: "var(--muted)", accent: "var(--accent)", accent2: "var(--accent2)",
  line: "var(--line)", flat: "var(--flat)",
  sans: "var(--sans)", serif: "var(--serif)",
};
const ML = ({ text }) => (text || "").split("\n").map((l, k) => (<React.Fragment key={k}>{k > 0 && <br />}{l}</React.Fragment>));
const ageLabel = (a) => (a === 0 ? "alla nascita" : `${a} ${a === 1 ? "anno" : "anni"}`);
const Kicker = ({ children, color }) => (
  <div style={{ fontFamily: G.sans, fontSize: 11.5, fontWeight: 600, letterSpacing: "3.2px", textTransform: "uppercase", color: color || G.muted }}>{children}</div>
);

export default function Slide({ s, c, stop, restart, videoOn, onPlayVideo, p = PRESET, demo = false, motif = "daisy", motifColor = "#C46A2B", motifColor2 = "#2E5A41" }) {
  const vref = useRef(null);
  const [vstarted, setVstarted] = useState(false);
  const [imgFit, setImgFit] = useState(null); // "cover" (ritratto) o "contain" (collage/larga)

  /* Simbolo dell'occasione: fiore (figlia), cuori (fidanzati), abbraccio (amiche).
     Colori passati come valori veri (gli SVG non leggono le variabili CSS). */
  const Sym = (sz) =>
    motif === "hearts" ? <Hearts size={sz} color={motifColor} color2={motifColor2} />
    : motif === "embrace" ? <Embrace size={sz} color={motifColor} color2={motifColor2} />
    : <Daisy size={sz} petal={motifColor} core={motifColor2} />;

  /* ── COPERTINA ── */
  if (s.type === "cover")
    return (
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", right: -74, top: 58, opacity: 0.92 }}>{Sym(300)}</div>
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 96 }}>
          <Kicker color={G.accent2}>{p.kicker}</Kicker>
          <div style={{ fontFamily: G.sans, fontWeight: 800, color: G.text, fontSize: 30, letterSpacing: "1px", marginTop: 16, textTransform: "uppercase" }}>Per</div>
          <div style={{ fontFamily: G.sans, fontWeight: 800, color: G.text, fontSize: (c.recipient || "").length > 9 ? 38 : (c.recipient || "").length > 7 ? 46 : 54, lineHeight: 0.9, letterSpacing: "-1.5px", textTransform: "uppercase", overflowWrap: "anywhere" }}>{c.recipient}</div>
          <div style={{ height: 4, width: 64, background: G.accent, margin: "22px 0 16px" }} />
          <div style={{ fontFamily: G.sans, fontSize: 12, letterSpacing: "2px", color: G.muted, textTransform: "uppercase" }}>{c.birthDate} {p.copy.coverDateSuffix}</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 54, textAlign: "center", fontFamily: G.sans, fontSize: 13, fontWeight: 500, color: G.muted, letterSpacing: ".4px" }}>{p.copy.coverCta}</div>
      </div>
    );

  /* ── STACCHI ── */
  if (s.type === "inter")
    return (
      <div style={{ position: "absolute", inset: 0, padding: "94px 30px 96px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ height: 4, width: 56, background: G.accent, marginBottom: 22 }} />
        <div style={{ fontFamily: G.sans, fontWeight: 800, textTransform: "uppercase", color: G.accent, fontSize: 60, lineHeight: 0.95, letterSpacing: "-1.5px" }}>{s.big}</div>
        <div style={{ fontFamily: G.sans, fontWeight: 400, color: G.muted, fontSize: 17, lineHeight: 1.5, marginTop: 22, maxWidth: 300 }}>{s.small}</div>
      </div>
    );

  /* ── ANNO (foto a tutto schermo + barra ocra) ── */
  if (s.type === "year") {
    const md = parseMedia(s.mediaUrl, s.photo);
    const isVideo = md.kind === "video";
    const isDirect = isVideo && md.direct;
    const vsrc = isVideo && !isDirect ? md.src + ((md.src.includes("youtube") || md.src.includes("vimeo")) ? (md.src.includes("?") ? "&" : "?") + "autoplay=1" : "") : md.src;
    const playing = isDirect ? vstarted : (isVideo && videoOn);
    const seekStart = (v) => { if (md.startAt && v && (v.currentTime || 0) < md.startAt) { try { v.currentTime = md.startAt; } catch (err) { /* */ } } };
    const startDirect = (e) => { stop(e); setVstarted(true); if (vref.current) { try { seekStart(vref.current); vref.current.play(); } catch (err) { /* */ } } onPlayVideo && onPlayVideo(); };
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#ECE4D3" }}>
        {isDirect ? (
          <video ref={vref} className="vframe" src={md.src} poster={s.photo || undefined} playsInline controls={vstarted} preload="none" style={{ position: "absolute", inset: 0 }} onLoadedMetadata={(e) => seekStart(e.target)} onPlay={() => { setVstarted(true); onPlayVideo && onPlayVideo(); }} />
        ) : isVideo ? (
          videoOn
            ? <iframe className="vframe" src={vsrc} title={`${c.recipient} ${s.year}`} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen frameBorder="0" style={{ position: "absolute", inset: 0 }} />
            : <button className="videoposter" onClick={(e) => { stop(e); onPlayVideo && onPlayVideo(); }} aria-label={`Riproduci il video del ${s.year}`}>{s.photo ? <img src={s.photo} alt="" /> : null}<span className="playbadge" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)" }}><Play size={26} fill="#FFF8EC" /></span></button>
        ) : md.kind === "image" ? (
          <div style={imgFit === "contain"
            ? { position: "absolute", top: 4, left: 0, right: 0, bottom: 200, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" } // foto larga/collage: nello spazio sopra la barra, niente beige vuoto sopra
            : { position: "absolute", inset: 0 }}>
            <img src={md.src} alt={`${c.recipient} ${s.year}`} onLoad={(e) => setImgFit((e.target.naturalWidth / e.target.naturalHeight) >= 0.85 ? "contain" : "cover")}
              style={imgFit === "contain"
                ? { maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }
                : { width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>{Sym(120)}</div>
        )}

        {isDirect && !vstarted && (
          <button className="video-playoverlay" onClick={startDirect} aria-label={`Riproduci il video del ${s.year}`}><span className="playbadge"><Play size={26} fill="#FFF8EC" /></span></button>
        )}

        {!playing && (
          <>
            {imgFit !== "contain" && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 120, background: "linear-gradient(180deg, rgba(255,250,240,0.78), transparent)" }} />}
            {imgFit !== "contain" && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "62%", background: `linear-gradient(180deg, transparent, ${G.flat} 86%)` }} />}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 92, background: G.accent, padding: "16px 26px", display: "flex", alignItems: "baseline", gap: 16 }}>
              {(() => { const big = (s.big != null && s.big !== "") ? s.big : (s.label == null ? s.age : null); return big != null ? (<span style={{ fontFamily: G.sans, fontWeight: 800, color: "#FFF8EC", fontSize: 46, lineHeight: 0.9, flexShrink: 0 }}>{big}</span>) : null; })()}
              <span style={{ flex: 1 }}>
              <div style={{ fontFamily: G.sans, fontSize: 11, fontWeight: 600, letterSpacing: "2px", color: "#FFF3E6", textTransform: "uppercase" }}>{s.label != null ? s.label : `${s.year} · ${ageLabel(s.age)}`}</div>
              <div style={{ fontFamily: G.sans, fontWeight: 700, color: "#FFF8EC", fontSize: 22, lineHeight: 1.2, marginTop: 6 }}><ML text={s.memory} /></div>
              </span>
            </div>
          </>
        )}
      </div>
    );
  }

  /* ── STATISTICHE ── */
  if (s.type === "stat") {
    const days = c.statDays != null ? c.statDays : Math.round(c.turning * 365.25);
    const over = s.variant === "days" ? p.copy.statDaysKicker : (p.bigNumberWord || "").toUpperCase();
    const value = s.variant === "days" ? itNum(days) : (c.statOrbits != null ? String(c.statOrbits) : String(c.turning));
    const lead = s.variant === "days" ? p.copy.statDaysLead : p.copy.statOrbitsLead;
    const mini = s.variant === "days"
      ? [[itNum(days * 24), p.copy.statDaysMini[0]], [itNum(days), p.copy.statDaysMini[1]], ["∞", p.copy.statDaysMini[2]]]
      : null;
    return (
      <div style={{ position: "absolute", inset: 0, padding: "94px 30px 110px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Kicker>{over}</Kicker>
        <div style={{ fontFamily: G.sans, fontWeight: 800, color: G.accent, fontSize: value.length > 3 ? 96 : 128, lineHeight: 0.84, letterSpacing: "-3px", margin: "14px 0 6px" }}>{value}</div>
        <div style={{ fontFamily: G.sans, fontWeight: 700, color: G.text, fontSize: 26, lineHeight: 1.2 }}><ML text={lead} /></div>
        {mini && (
          <div style={{ display: "flex", gap: 22, marginTop: 28, flexWrap: "wrap" }}>
            {mini.map(([v, l], k) => (
              <div key={k}>
                <div style={{ fontFamily: G.sans, fontWeight: 800, color: G.text, fontSize: 24, lineHeight: 1 }}>{v}</div>
                <div style={{ fontFamily: G.sans, fontSize: 11, color: G.muted, marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ── LE 5 CANZONI ── */
  if (s.type === "songs") {
    const list = (c.topSongs || []).map((t) => [t.title || "—", t.artist || "da scegliere insieme"]);
    return (
      <div style={{ position: "absolute", inset: 0, padding: "94px 30px 110px", overflowY: "auto" }}>
        <Kicker>{p.copy.songsKicker}</Kicker>
        <div style={{ fontFamily: G.sans, fontWeight: 800, color: G.text, fontSize: 46, lineHeight: 1, marginTop: 8 }}>{p.copy.songsTitle}</div>
        <div style={{ marginTop: 24 }}>
          {list.map(([title, artist], k) => {
            const real = title !== "—";
            return (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 16, padding: "13px 0", borderTop: k === 0 ? "none" : `1px solid ${G.line}` }}>
                <span style={{ fontFamily: G.sans, fontWeight: 800, color: k === 0 ? G.accent : G.muted, fontSize: 26, width: 26 }}>{k + 1}</span>
                <div style={{ flex: 1, opacity: real ? 1 : 0.55 }}>
                  <div style={{ fontFamily: G.sans, fontWeight: 700, color: G.text, fontSize: 19, lineHeight: 1.1 }}>{title}</div>
                  <div style={{ fontFamily: G.sans, fontSize: 12.5, color: G.muted, marginTop: 3 }}>{artist}</div>
                </div>
                {k === 0 && Sym(18)}
              </div>
            );
          })}
        </div>
        {c.playlistUrl && (
          <a href={c.playlistUrl} target="_blank" rel="noreferrer" onClick={stop}
            style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 22, textDecoration: "none", fontFamily: G.sans, fontSize: 12.5, fontWeight: 700, letterSpacing: ".3px", color: "#FFF8EC", background: "#2E5A41", borderRadius: 999, padding: "11px 18px" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#1DB954" }} /> Ascolta la playlist su Spotify ↗
          </a>
        )}
      </div>
    );
  }

  /* ── FINALE ("E ora… guardati, sei tu": selfie grande + «Avrai» piccola sotto) ── */
  if (s.type === "finale") {
    return (
      <div style={{ position: "absolute", inset: 0, padding: "78px 30px 104px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Kicker color={G.accent2}>{p.copy.intro3.big}</Kicker>
        <div style={{ fontFamily: G.sans, fontWeight: 800, color: G.text, fontSize: 38, lineHeight: 1.02, letterSpacing: "-0.5px", marginTop: 10, marginBottom: 20 }}>
          <ML text={p.copy.intro3.small} />
        </div>
        <div onClick={stop}>
          {demo ? (
            <div style={{ position: "relative", borderRadius: 18, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.18)" }}>
              <img src={c.finalePhoto} alt="" style={{ width: "100%", display: "block", aspectRatio: "4 / 5", objectFit: "cover" }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "26px 16px 12px", background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.45))", color: "#fff", fontFamily: G.sans, fontSize: 12, letterSpacing: ".4px", textAlign: "center" }}>
                qui ci sarai tu ✨
              </div>
            </div>
          ) : (
            <SelfieCapture stop={stop} />
          )}
        </div>
        <div style={{ marginTop: 20, display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
          {c.songUrl && (
            <a href={c.songUrl} target="_blank" rel="noreferrer" onClick={stop} style={{ display: "inline-flex", alignItems: "center", gap: 7, textDecoration: "none", fontFamily: G.sans, fontSize: 11, fontWeight: 600, letterSpacing: ".5px", color: G.muted }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#1DB954" }} /> «{c.songTitle}» su Spotify ↗
            </a>
          )}
          <button onClick={(e) => { stop(e); restart(); }} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "none", color: G.muted, fontFamily: G.sans, fontSize: 11, letterSpacing: ".06em", cursor: "pointer" }}><RotateCcw size={13} /> rivedi</button>
        </div>
      </div>
    );
  }

  /* ── LETTERA ── */
  if (s.type === "letter")
    return (
      <div style={{ position: "absolute", inset: 0, padding: "94px 30px 110px", overflowY: "auto" }}>
        <Kicker>Un'ultima cosa</Kicker>
        <div style={{ fontFamily: G.sans, fontWeight: 600, color: G.text, fontSize: 18, lineHeight: 1.5, marginTop: 18 }}>
          {(c.letter || "").split("\n").filter(Boolean).map((p, k) => (
            <p key={k} style={{ margin: k === 0 ? 0 : "1.3em 0 0" }}>{p}</p>
          ))}
        </div>
        <div style={{ fontFamily: G.serif, fontStyle: "italic", color: G.accent, fontSize: 30, marginTop: 24 }}>— {c.signoff}</div>
      </div>
    );

  return null;
}
