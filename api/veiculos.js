export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  try {
    const minuto = new Date(Date.now() - 60000).toISOString().slice(0,16) + ':00Z';
    const url = 'https://its.mobilidade.rio/v1/geolocalizacao/veiculos?limit=1000&minuto_utc=' + encodeURIComponent(minuto);
    const r = await fetch(url);
    const text = await r.text();
    res.status(r.status).setHeader('Content-Type', 'application/json').send(text);
  } catch (e) {
    res.status(500).json({ error: String(e), veiculos: [] });
  }
}
