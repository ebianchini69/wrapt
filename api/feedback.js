// Funzione serverless Vercel: raccoglie i FEEDBACK dei tester (beta Wrapt).
// ----------------------------------------------------------------------------
// Salva ogni feedback in un blob separato sotto `feedback/`. Campi previsti:
// nome (facoltativo), bug, osservazioni, feature preferita, cosa manca.
//   POST { name?, bug?, note?, fav?, missing? } -> salva 1 feedback
//   GET                                          -> { count, items[] } per leggerli
// (GET non è linkato da nessuna parte: serve a Elena per rileggere i riscontri.)
import { put, list } from "@vercel/blob";

const PREFIX = "feedback/";
const clip = (s, n = 4000) => String(s == null ? "" : s).slice(0, n);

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
      const b = await readBody(req);
      const rec = {
        name: clip(b.name, 120),
        bug: clip(b.bug),
        note: clip(b.note),
        fav: clip(b.fav),
        missing: clip(b.missing),
        at: new Date().toISOString(),
      };
      // serve almeno un campo compilato
      if (![rec.bug, rec.note, rec.fav, rec.missing].some((x) => x.trim())) {
        res.status(400).json({ error: "feedback vuoto" }); return;
      }
      const ts = new Date().toISOString().replace(/[:.]/g, "-");
      await put(`${PREFIX}${ts}.json`, JSON.stringify(rec), {
        access: "public", contentType: "application/json", addRandomSuffix: true,
      });
      res.status(200).json({ ok: true });
      return;
    }
    if (req.method === "GET") {
      // Lettura riservata (testi e nomi dei tester): serve la chiave ?k= (env
      // STATS_KEY). Fail-closed: senza chiave configurata, niente lettura.
      const key = process.env.STATS_KEY;
      if (!key || String((req.query && req.query.k) || "") !== key) {
        res.status(401).json({ error: "non autorizzato" }); return;
      }
      const { blobs } = await list({ prefix: PREFIX });
      const items = [];
      for (const bl of blobs) {
        try { const r = await fetch(bl.url, { cache: "no-store" }); items.push(await r.json()); } catch { /* */ }
      }
      items.sort((a, b) => (a.at < b.at ? 1 : -1)); // più recenti prima
      res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");
      res.status(200).json({ count: items.length, items });
      return;
    }
    res.status(405).json({ error: "metodo non consentito" });
  } catch (e) {
    res.status(500).json({ error: String((e && e.message) || e) });
  }
}
