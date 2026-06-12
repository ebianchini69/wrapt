// Funzione serverless Vercel: salva i selfie nel cloud (Vercel Blob) e li elenca.
// POST { image: "data:image/jpeg;base64,..." } -> carica e restituisce { url }
// GET -> { selfies: [{ url, uploadedAt }] }  (per la galleria nell'editor)
import { put, list } from "@vercel/blob";

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      // Lettura riservata (sono volti di persone): serve la chiave ?k= (env
      // STATS_KEY), fail-closed. Il POST resta aperto per chi riceve il regalo.
      const key = process.env.STATS_KEY;
      if (!key || String((req.query && req.query.k) || "") !== key) {
        res.status(401).json({ error: "non autorizzato" }); return;
      }
      const { blobs } = await list({ prefix: "selfie/" });
      const selfies = blobs
        .map((b) => ({ url: b.url, uploadedAt: b.uploadedAt }))
        .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
      res.status(200).json({ selfies });
      return;
    }
    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const dataUrl = body.image || "";
      const m = dataUrl.match(/^data:(image\/\w+);base64,(.+)$/);
      if (!m) { res.status(400).json({ error: "immagine non valida" }); return; }
      const buffer = Buffer.from(m[2], "base64");
      const ts = new Date().toISOString().replace(/[:.]/g, "-");
      const blob = await put(`selfie/${ts}.jpg`, buffer, { access: "public", contentType: m[1], addRandomSuffix: true });
      res.status(200).json({ url: blob.url });
      return;
    }
    res.status(405).json({ error: "metodo non consentito" });
  } catch (e) {
    res.status(500).json({ error: String(e && e.message || e) });
  }
}
