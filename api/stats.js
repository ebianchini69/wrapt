// Funzione serverless Vercel: STATS aggregate per Elena (beta Wrapt).
// Calcola tutto lato server (token corretto in env) ed ESCLUDE i probe di test,
// così i numeri mostrati a /stats.html sono puliti senza cancellare nulla.
//   GET -> { funnel, leads, gifts, feedback }
import { list } from "@vercel/blob";

// id/regali e feedback creati durante i test interni: vanno esclusi dai conteggi reali.
const PROBE_GIFTS = new Set([
  "euverify001", "prodeuprobe1", "euprobefresh", "euprobezzz",
  "3yd6rga6kdxbc8bxprtdzmqq", "cjge5zz6zjbwmjt99n932izm", // 2 demo ricreate (esempi)
]);
const isProbeFeedback = (f) =>
  (f.name || "").trim().toLowerCase() === "probe" ||
  /(^|\b)(test|probe)\b/i.test(f.missing || "") && /(^|\b)(test|probe)\b/i.test(f.fav || "");

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") { res.status(405).json({ error: "metodo non consentito" }); return; }
    // Dashboard privata: serve la chiave (?k=) impostata in env STATS_KEY.
    // Fail-closed: se la chiave non è configurata nell'ambiente, niente lettura.
    const key = process.env.STATS_KEY;
    if (!key || String((req.query && req.query.k) || "") !== key) {
      res.status(401).json({ error: "non autorizzato" }); return;
    }

    // EVENTI (events/<evento>/<file>)
    const events = {};
    {
      const { blobs } = await list({ prefix: "events/" });
      for (const b of blobs) {
        const ev = b.pathname.split("/")[1] || "altro";
        events[ev] = (events[ev] || 0) + 1;
      }
    }

    // LEAD (solo conteggio)
    let leads = 0;
    { const { blobs } = await list({ prefix: "leads/" }); leads = blobs.length; }

    // REGALI (content/g/<id>.json) — conteggio escludendo i probe
    let giftsTotal = 0, giftsReal = 0;
    {
      const { blobs } = await list({ prefix: "content/g/" });
      giftsTotal = blobs.length;
      for (const b of blobs) {
        const id = b.pathname.replace(/^content\/g\//, "").replace(/\.json$/, "");
        if (!PROBE_GIFTS.has(id)) giftsReal++;
      }
    }

    // FEEDBACK (escludo i probe), tengo il testo per Elena
    const feedback = [];
    {
      const { blobs } = await list({ prefix: "feedback/" });
      for (const b of blobs) {
        try { const f = await (await fetch(b.url, { cache: "no-store" })).json();
          if (!isProbeFeedback(f)) feedback.push(f);
        } catch { /* */ }
      }
      feedback.sort((a, b) => (a.at < b.at ? 1 : -1));
    }

    res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");
    res.status(200).json({
      funnel: {
        demoAperte: events.demo_open || 0,
        clickCrea: events.unlock_click || 0,
        pubblicati: events.paywall_email || 0,
      },
      interesse: {
        like_design: events.like_design || 0,
        like_lifetime: events.like_lifetime || 0,
        email_design: events.email_design || 0,
        email_lifetime: events.email_lifetime || 0,
      },
      leads,
      gifts: { reali: giftsReal, totaleNelloStore: giftsTotal },
      feedback: { count: feedback.length, items: feedback },
    });
  } catch (e) {
    res.status(500).json({ error: String((e && e.message) || e) });
  }
}
