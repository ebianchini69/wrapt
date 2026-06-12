import React from "react";

/* Due cuori che si sovrappongono — per la demo "fidanzati".
   Eleganti, non stucchevoli: uno pieno davanti, uno sfumato dietro. */
const H = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

export default function Hearts({ size = 120, color = "#C0506E", color2 = "#8E3B57" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ overflow: "visible", display: "block" }}>
      <path d={H} transform="translate(48 14) scale(2.8)" fill={color2} opacity="0.4" />
      <path d={H} transform="translate(16 40) scale(3.4)" fill={color} opacity="0.95" />
    </svg>
  );
}
