import React, { useRef, useState } from "react";
import { Camera, Download, Share2 } from "lucide-react";
import { resizeImage } from "../utils/media";

const FUN = ["🌼", "🌻", "🌼", "✨", "💫", "🌟", "🌈", "🎀"]; // margherita gialla & co. (random)
const pickEmoji = () => FUN[Math.floor(Math.random() * FUN.length)];

/* Chiusura del regalo: "guardati, sei tu". Chi guarda si fa un selfie all'impronta,
   lo VEDE grande, e si salva in cloud (Vercel Blob via /api/selfie) così la mamma lo
   ritrova nell'editor. Poi: Salva (tiene la foto sul telefono) e Condividi (link del regalo). */
export default function SelfieCapture({ stop }) {
  const inputRef = useRef(null);
  const [state, setState] = useState("idle"); // idle | up | done | err
  const [img, setImg] = useState(null);        // il selfie da mostrare ("sei tu")
  const [shared, setShared] = useState("");    // "" | "copied"
  const [emoji] = useState(pickEmoji);          // emoji random per questa chiusura

  const onPick = async (file) => {
    if (!file) return;
    setState("up");
    try {
      const dataUrl = await resizeImage(file, 900);
      setImg(dataUrl); // si vede subito, anche se l'invio è ancora in corso
      const r = await fetch("/api/selfie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });
      setState(r.ok ? "done" : "err");
    } catch (e) { setState("err"); }
  };

  // SALVA: su telefono usa il foglio nativo ("Salva immagine"), altrimenti download classico
  const onSave = async (e) => {
    stop && stop(e);
    try {
      const blob = await (await fetch(img)).blob();
      const file = new File([blob], "il-mio-wrapped-18.jpg", { type: "image/jpeg" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
    } catch (err) { /* fallback sotto */ }
    const a = document.createElement("a");
    a.href = img; a.download = "il-mio-wrapped-18.jpg"; a.click();
  };

  // CONDIVIDI: manda il regalo CON la foto finale (selfie) allegata, non solo il link
  const onShare = async (e) => {
    stop && stop(e);
    const url = (window.location.origin + window.location.pathname).replace(/\/$/, "");
    const text = `Guarda il mio Wrapt ${pickEmoji()}`;
    try {
      // 1. prova a condividere foto + testo + link insieme
      if (img) {
        const blob = await (await fetch(img)).blob();
        const file = new File([blob], "wrapped-18.jpg", { type: "image/jpeg" });
        const data = { title: "Wrapt", text, url, files: [file] };
        if (navigator.canShare && navigator.canShare(data)) { await navigator.share(data); return; }
      }
      // 2. solo testo + link
      if (navigator.share) { await navigator.share({ title: "Wrapt", text, url }); return; }
      // 3. fallback: copia il link
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setShared("copied");
        setTimeout(() => setShared(""), 2500);
      }
    } catch (err) { /* condivisione annullata */ }
  };

  const pick = (e) => { stop && stop(e); if (inputRef.current) inputRef.current.click(); };
  const hidden = (
    <input ref={inputRef} type="file" accept="image/*" capture="user" style={{ display: "none" }}
      onChange={(e) => onPick(e.target.files && e.target.files[0])} />
  );

  const btnPrimary = { display: "inline-flex", alignItems: "center", gap: 7, background: "#2E5A41", color: "#FFF8EC", border: "none", borderRadius: 999, padding: "10px 18px", fontFamily: "'Archivo', system-ui, sans-serif", fontWeight: 700, fontSize: 13, letterSpacing: ".3px", cursor: "pointer" };
  const btnOutline = { display: "inline-flex", alignItems: "center", gap: 7, background: "none", color: "#211E18", border: "1.5px solid rgba(33,30,24,0.25)", borderRadius: 999, padding: "10px 18px", fontFamily: "'Archivo', system-ui, sans-serif", fontWeight: 700, fontSize: 13, letterSpacing: ".3px", cursor: "pointer" };

  // Dopo lo scatto: il selfie grande + "sei tu" + Salva / Condividi
  if (img)
    return (
      <div style={{ width: "100%" }}>
        <div style={{ width: "100%", height: 300, overflow: "hidden", borderRadius: 4, background: "#211E18", boxShadow: "0 18px 40px -22px rgba(40,30,20,0.6)" }}>
          <img src={img} alt="sei tu" style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }} />
        </div>
        <div style={{ fontFamily: "'Archivo', system-ui, sans-serif", fontWeight: 700, fontSize: 14, color: "#C46A2B", marginTop: 10, letterSpacing: ".3px" }}>
          {state === "up" ? "sei tu — invio…" : `sei tu ${emoji}`}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
          <button onClick={onSave} style={btnPrimary}><Download size={15} /> Salva</button>
          <button onClick={onShare} style={btnOutline}>
            <Share2 size={15} /> {shared === "copied" ? "link copiato ✓" : "Condividi"}
          </button>
        </div>
        <button onClick={pick}
          style={{ marginTop: 12, background: "none", border: "none", color: "#7C7565", fontFamily: "'Archivo', system-ui, sans-serif", fontSize: 11.5, letterSpacing: ".06em", cursor: "pointer", padding: 0 }}>
          rifai il selfie
        </button>
        {hidden}
      </div>
    );

  return (
    <>
      <button className="selfie-btn" disabled={state === "up"} onClick={pick}>
        <Camera size={16} /> {state === "up" ? "un attimo…" : "guardati: fatti un selfie"}
      </button>
      {hidden}
    </>
  );
}
