// Funzione serverless Vercel: RACCOGLIE l'email lasciata prima del "Pubblica".
// ----------------------------------------------------------------------------
// Privacy: a differenza di /api/track (conteggi pubblici, zero PII), QUI c'è una
// email. Viene scritta in un blob separato sotto `leads/`, con suffisso random
// nel nome → percorso non indovinabile, e NON viene mai servita a chi apre il
// regalo (chi visita ?g=<id> legge solo content/g/<id>.json, mai leads/).
// È una raccolta minima per il soft-launch: solo email + giftId + timestamp.
//
//   POST { giftId, email } -> salva 1 lead
//   GET                    -> { count }   (solo il numero, nessuna email in chiaro)
import { put, list } from "@vercel/blob";

const PREFIX = "leads/";

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8");
  try { return JSON.parse(raw); } catch { return {}; }
}

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || "").trim());

export default async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const body = await readBody(req);
      const email = String((body && body.email) || "").trim().slice(0, 120);
      if (!isEmail(email)) { res.status(400).json({ error: "email non valida" }); return; }
      const giftId = String((body && body.giftId) || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);
      const ts = new Date().toISOString().replace(/[:.]/g, "-");
      const record = { email, giftId: giftId || null, at: new Date().toISOString() };
      await put(`${PREFIX}${ts}.json`, JSON.stringify(record), {
        access: "public", contentType: "application/json", addRandomSuffix: true,
      });
      res.status(200).json({ ok: true });
      return;
    }
    if (req.method === "GET") {
      // Solo il conteggio: non esponiamo le email via API.
      const { blobs } = await list({ prefix: PREFIX });
      res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");
      res.status(200).json({ count: blobs.length });
      return;
    }
    res.status(405).json({ error: "metodo non consentito" });
  } catch (e) {
    res.status(500).json({ error: String((e && e.message) || e) });
  }
}
