import React, { useMemo } from "react";

export default function Atmosphere({ fx }) {
  const stars = useMemo(() => Array.from({ length: 26 }, () => ({
    l: Math.random() * 100, t: Math.random() * 70, s: 1 + Math.random() * 2,
    d: Math.random() * 3, dur: 2 + Math.random() * 3,
  })), []);
  const drops = useMemo(() => Array.from({ length: 9 }, () => ({
    l: Math.random() * 100, d: Math.random() * 6, dur: 7 + Math.random() * 6,
    sc: 0.6 + Math.random() * 0.8,
  })), []);

  if (fx === "stars")
    return (
      <div className="atmo" aria-hidden>
        {stars.map((s, i) => (
          <span key={i} className="star" style={{
            left: `${s.l}%`, top: `${s.t}%`, width: s.s, height: s.s,
            animationDelay: `${s.d}s`, animationDuration: `${s.dur}s`,
          }} />
        ))}
      </div>
    );

  if (fx === "petals" || fx === "leaves")
    return (
      <div className="atmo" aria-hidden>
        {drops.map((d, i) => (
          <span key={i} className={fx === "petals" ? "petal" : "leaf"} style={{
            left: `${d.l}%`, animationDelay: `${d.d}s`, animationDuration: `${d.dur}s`,
            transform: `scale(${d.sc})`,
          }} />
        ))}
      </div>
    );

  return null;
}
