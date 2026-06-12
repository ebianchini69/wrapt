// Funzione serverless Vercel: pubblica/legge il CONTENUTO del regalo nel cloud.
// Così le modifiche fatte dall'editor arrivano al link pubblico (le vede anche
// chi riceve il regalo), non restano solo sul dispositivo di chi edita.
//   GET  -> { content: {...} | null, updatedAt }
//   POST { content: {...} } -> salva e restituisce { ok: true }
import { put, list } from "@vercel/blob";

// Multi-regalo: ?id=<id> → content/g/<id>.json. Senza id → chiave storica unica.
function keyFor(req) {
  let id = "";
  try { id = (req.query && req.query.id) || ""; } catch (e) { id = ""; }
  id = String(id).replace(/[^a-z0-9]/gi, "").slice(0, 40);
  return id ? `content/g/${id}.json` : "content/wrapped.json";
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
    const KEY = keyFor(req);
    if (req.method === "GET") {
      const { blobs } = await list({ prefix: KEY });
      const b = blobs.find((x) => x.pathname === KEY);
      res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");
      if (!b) { res.status(200).json({ content: null }); return; }
      const r = await fetch(b.url, { cache: "no-store" });
      const content = await r.json();
      res.status(200).json({ content, updatedAt: b.uploadedAt });
      return;
    }
    if (req.method === "POST") {
      const body = await readBody(req);
      const content = body && body.content;
      if (!content || typeof content !== "object") { res.status(400).json({ error: "contenuto non valido" }); return; }
      await put(KEY, JSON.stringify(content), {
        access: "public", contentType: "application/json",
        addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 0,
      });
      res.status(200).json({ ok: true });
      return;
    }
    res.status(405).json({ error: "metodo non consentito" });
  } catch (e) {
    res.status(500).json({ error: String((e && e.message) || e) });
  }
}
