// "La canzone giusta": trova il brano dal NOME, senza credenziali.
// Usa l'iTunes Search API (gratuita, pubblica). Restituisce nome/artista esatti,
// un'anteprima 30s (m4a, suonabile nel regalo) e il link al brano.
//   GET ?q=<titolo artista> -> { found, name, artist, previewUrl, trackUrl, artwork }
export default async function handler(req, res) {
  try {
    const q = (req.query && req.query.q ? String(req.query.q) : "").trim();
    if (!q) { res.status(400).json({ error: "query mancante" }); return; }
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=1&country=IT`;
    const r = await fetch(url, { headers: { "User-Agent": "wrapped/1.0" } });
    const d = await r.json();
    const t = d && Array.isArray(d.results) ? d.results[0] : null;
    res.setHeader("Cache-Control", "public, max-age=86400");
    if (!t) { res.status(200).json({ found: false }); return; }
    res.status(200).json({
      found: true,
      name: t.trackName || "",
      artist: t.artistName || "",
      previewUrl: t.previewUrl || "",
      trackUrl: t.trackViewUrl || "",
      artwork: t.artworkUrl100 || "",
    });
  } catch (e) {
    res.status(500).json({ error: String((e && e.message) || e) });
  }
}
