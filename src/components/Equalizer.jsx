import React from "react";
import { GOLD } from "../utils/constants";

export default function Equalizer({ color = GOLD }) {
  return (
    <span className="eq" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ background: color, animationDelay: `${i * 0.13}s` }} />
      ))}
    </span>
  );
}
