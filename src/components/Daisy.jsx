import React from "react";

/* Fiore di margherita geometrico. Colori personalizzabili (direzione Grafico:
   petali ocra, cuore verde). Mantiene bloom/spin per la copertina. */
export default function Daisy({ size = 120, bloom = false, spin = false, petal = "#C46A2B", core = "#2E5A41", petals = 12 }) {
  const arr = Array.from({ length: petals });
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ animation: spin ? "spin 26s linear infinite" : "none", overflow: "visible", display: "block" }}>
      <g transform="translate(60 60)">
        {arr.map((_, i) => (
          <ellipse key={i} rx="9" ry="30" cx="0" cy="-30" transform={`rotate(${(i * 360) / petals})`} fill={petal}
            style={{ transformOrigin: "0 0", opacity: 0.96,
              animation: bloom ? "bloom .7s cubic-bezier(.2,.9,.3,1.2) both" : "none",
              animationDelay: bloom ? `${0.25 + i * 0.045}s` : "0s" }} />
        ))}
        <circle r="15" fill={core} style={{ animation: bloom ? "pop .5s ease both" : "none", animationDelay: bloom ? "1s" : "0s" }} />
        <circle r="15" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
