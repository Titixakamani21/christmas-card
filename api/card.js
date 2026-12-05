// Serves the card with a personalised WhatsApp preview ("A little Christmas for Nani")
module.exports = async (req, res) => {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const base = `https://${host}`;
  const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  try {
    const r = await fetch(`${base}/index.html`);
    let html = await r.text();
    const to = (req.query && req.query.to ? String(req.query.to) : '').slice(0, 40);
    const from = (req.query && req.query.from ? String(req.query.from) : '').slice(0, 40);
    const title = to ? `💌 A little Christmas for ${to}` : "💌 You've got a Christmas letter";
    const desc = from ? `From ${from}. Tap to open your card` : 'Tap to open your card';
    html = html
      .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}">`)
      .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(desc)}">`)
      .replace('<meta property="og:image" content="/og.jpg">', `<meta property="og:image" content="${base}/og.jpg">`);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
    res.status(200).send(html);
  } catch (e) {
    res.writeHead(302, { Location: '/index.html' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '') });
    res.end();
  }
};
