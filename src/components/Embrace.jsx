import React from "react";

/* Due cerchi che si abbracciano — per la demo "amiche".
   Abbraccio / affetto / sostegno: due anelli intrecciati (due amiche). Verde + accento. */
export default function Embrace({ size = 120, color = "#E27A39", color2 = "#2E7D75" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ overflow: "visible", display: "block" }}>
      <circle cx="46" cy="64" r="33" fill="none" stroke={color2} strokeWidth="9" opacity="0.95" />
      <circle cx="80" cy="50" r="33" fill="none" stroke={color} strokeWidth="9" opacity="0.92" />
    </svg>
  );
}
