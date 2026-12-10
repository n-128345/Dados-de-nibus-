export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  const headers = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36', 'Accept': 'application/json' };
  const tries = [];
  const minuto = new Date(Date.now() - 60000).toISOString().slice(0,16) + ':00Z';
  const urls = [
    'https://its.mobilidade.rio/v1/geolocalizacao/veiculos?limit=1000',
    'https://its.mobilidade.rio/v1/geolocalizacao/veiculos?limit=1000&minuto_utc=' + encodeURIComponent(minuto),
  ];
  for (const url of urls) {
    try {
      const r = await fetch(url, { headers });
      const text = await r.text();
      tries.push(url + ' -> ' + r.status + ' len=' + text.length);
      if (r.ok && text.length > 100) {
        res.status(200).setHeader('Content-Type', 'application/json').send(text);
        return;
      }
    } catch (e) { tries.push(url + ' -> ERRO ' + String(e)); }
  }
  res.status(502).json({ error: 'SMTR bloqueou Vercel', tries, veiculos: [] });
}
