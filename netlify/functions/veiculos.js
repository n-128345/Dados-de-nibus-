export async function handler(event, context) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,OPTIONS', 'Content-Type': 'application/json' };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: cors, body: '' };
  try {
    const urls = [
      'https://dados.mobilidade.rio/gps/sppo',
      'https://dados.mobilidade.rio/gtfs/realtime'
    ];
    for (const url of urls) {
      const r = await fetch(url, { headers: { 'Accept': '*/*' } });
      const buf = await r.arrayBuffer();
      if (r.ok) return { statusCode: 200, headers: cors, body: JSON.stringify({ ok: true, url, tamanho: buf.byteLength, tipo: r.headers.get('content-type') }) };
    }
    return { statusCode: 200, headers: cors, body: JSON.stringify({ veiculos: [], error: 'SPPO e GTFS Realtime deram 404' }) };
  } catch (e) {
    return { statusCode: 500, headers: cors, body: JSON.stringify({ veiculos: [], error: e.message }) };
  }
}
