// Click counter: sirf tool ka naam aur reel number aage bhejta hai.
// User ka naam, IP ya koi personal data save nahi hota.
// Asal ginti Sahi ki private Google Sheet mein hoti hai (Apps Script web app).
// Vercel project mein environment variable CLICK_WEBHOOK_URL set karna hoga
// (Apps Script deploy karne ke baad jo URL mile). Guide dekho: GUIDE.md
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const tool = String((body && body.tool) || '').slice(0, 120);
  const reel = String((body && body.reel) || '').slice(0, 10);
  if (!tool) return res.status(400).json({ ok: false });
  const hook = process.env.CLICK_WEBHOOK_URL;
  if (!hook) return res.status(202).json({ ok: true, counted: false, reason: 'CLICK_WEBHOOK_URL set nahi hai' });
  try {
    await fetch(hook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool, reel }),
    });
    return res.status(200).json({ ok: true, counted: true });
  } catch {
    return res.status(202).json({ ok: true, counted: false });
  }
}
