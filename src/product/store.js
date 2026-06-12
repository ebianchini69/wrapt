/* ============================================================================
   STORE — livello dati "multi-regalo" (un ID per ogni Wrapped).
   ----------------------------------------------------------------------------
   Ogni regalo creato dall'editor ha un suo ID e vive separato dagli altri.
     - newGiftId()        → genera un ID breve e nuovo
     - saveGift(id, c)    → salva il contenuto (locale subito; cloud best-effort)
     - loadGift(id)       → carica (cloud-first, poi locale)

   Locale = IndexedDB (storage.js), funziona offline e su questo dispositivo.
   Cloud  = /api/content?id=<id> (Vercel Blob): rende il regalo apribile da un
   LINK su qualsiasi telefono. Richiede che lo storage Blob sia configurato sul
   progetto Vercel; finché non lo è, il salvataggio locale basta per creare e
   rivedere il regalo su questo dispositivo.
   ========================================================================== */
import { getStorage } from "../utils/storage";

const storage = getStorage();
const keyFor = (id) => `gift:${id}`;

/** ID casuale e NON indovinabile (24 caratteri ≈ 120 bit).
   PRIVACY: il link È la chiave d'accesso al regalo (foto/ricordi su blob).
   Un ID lungo e crittograficamente casuale rende l'URL non indovinabile —
   è la mitigazione richiesta dalla valutazione di rischio (no URL corti). */
export function newGiftId() {
  const alpha = "abcdefghijkmnpqrstuvwxyz23456789"; // 32 simboli, niente 0/o/1/l
  const n = 24;
  let id = "";
  try {
    const c = (typeof globalThis !== "undefined" && globalThis.crypto) || (typeof window !== "undefined" && window.crypto);
    const buf = new Uint8Array(n);
    c.getRandomValues(buf);
    for (let i = 0; i < n; i++) id += alpha[buf[i] & 31]; // 32 simboli → mappatura uniforme
  } catch (e) {
    for (let i = 0; i < n; i++) id += alpha[Math.floor(Math.random() * alpha.length)];
  }
  return id;
}

/** Salva il regalo: locale (sempre) + cloud (se disponibile). */
export async function saveGift(id, content) {
  const stamped = { ...content, updatedAt: Date.now() };
  try { await storage.set(keyFor(id), JSON.stringify(stamped)); } catch (e) { /* */ }
  try {
    await fetch(`/api/content?id=${encodeURIComponent(id)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, content: stamped }),
    });
  } catch (e) { /* cloud non disponibile: il locale basta */ }
  return stamped;
}

/** Carica il regalo: prima il cloud (versione pubblica), poi il locale. */
export async function loadGift(id) {
  let cloud = null, local = null;
  try {
    const r = await fetch(`/api/content?id=${encodeURIComponent(id)}`, { cache: "no-store" });
    if (r.ok) { const d = await r.json(); if (d && d.content) cloud = d.content; }
  } catch (e) { /* offline o cloud assente */ }
  try {
    const res = await storage.get(keyFor(id));
    if (res && res.value) local = JSON.parse(res.value);
  } catch (e) { /* nessun locale */ }
  if (cloud && local) return (cloud.updatedAt || 0) >= (local.updatedAt || 0) ? cloud : local;
  return cloud || local;
}
