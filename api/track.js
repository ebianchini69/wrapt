// Funzione serverless Vercel: CONTA gli eventi del soft launch.
// Obiettivo n.1: sapere quanti toccano «Sblocca la musica — €9».
//
// Come funziona: ogni evento scrive un piccolo blob (events/<evento>/<ts>.json).
// Conteggio race-free: la somma è semplicemente "quanti blob ci sono" — niente
// contatore condiviso da incrementare, quindi nessun click va perso anche con
// più persone in contemporanea. Misura grezza ma affidabile; le analisi fini
// (sorgente, conversione) verranno dopo con un analytics vero.
//
//   POST { event, meta? } -> registra 1 evento     (chiamata fire-and-forget dal client)
//   GET                   -> { counts: { evento: N }, total }   (per leggere i numeri)
//
// NB: i blob sono pubblici e NON contengono dati personali (niente email/nome):
//     qui finiscono solo il nome-evento, un timestamp ed eventuale meta non-PII.
import { put, list } from "@vercel/blob";

const PREFIX = "events/";

// Eventi noti del funnel; un evento sconosciuto finisce in "altro" (così un POST
// arbitrario non può creare cartelle a piacere né iniettare percorsi nei blob).
const KNOWN = new Set([
  "unlock_click", "paywall_email", "demo_open", "lead_click",
  // fake-door pricing: like / email opzionale, contati per tier
  "like_design", "like_lifetime", "email_design", "email_lifetime",
]);

function slug(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8");
  try { return JSON.parse(raw); } catch { return {}; }
}

export default async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const body = await readBody(req);
      const raw = slug(body && body.event);
      const event = KNOWN.has(raw) ? raw : "altro";
      const ts = new Date().toISOString().replace(/[:.]/g, "-");
      const rand = Math.random().toString(36).slice(2, 8);
      const record = { event, at: new Date().toISOString(), meta: (body && body.meta) || null };
      await put(`${PREFIX}${event}/${ts}-${rand}.json`, JSON.stringify(record), {
        access: "public", contentType: "application/json", addRandomSuffix: false,
      });
      res.status(200).json({ ok: true });
      return;
    }
    if (req.method === "GET") {
      const { blobs } = await list({ prefix: PREFIX });
      const counts = {};
      for (const b of blobs) {
        const ev = b.pathname.split("/")[1] || "altro"; // events/<evento>/<file>
        counts[ev] = (counts[ev] || 0) + 1;
      }
      res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");
      res.status(200).json({ counts, total: blobs.length });
      return;
    }
    res.status(405).json({ error: "metodo non consentito" });
  } catch (e) {
    res.status(500).json({ error: String((e && e.message) || e) });
  }
}
