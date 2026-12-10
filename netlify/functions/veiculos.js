export async function handler(event, context) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,OPTIONS', 'Content-Type': 'application/json' };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: cors, body: '' };
  const urls = [
    'https://dados.mobilidade.rio/gtfs/realtime',
    'https://dados.mobilidade.rio/gtfs/realtime/vehiclepositions',
    'https://dados.mobilidade.rio/gtfs/vehiclepositions',
    'https://dados.mobilidade.rio/gtfs/realtime/vehicle_positions',
    'https://dados.mobilidade.rio/gps/brt',
    'https://dados.mobilidade.rio/gps/sppo'
  ];
  const out = [];
  for (const url of urls) {
    try {
      const r = await fetch(url, { headers: { 'Accept': '*/*' } });
      const buf = await r.arrayBuffer();
      out.push({ url, status: r.status, tamanho: buf.byteLength });
    } catch (e) { out.push({ url, status: 'erro', erro: e.message }); }
  }
  return { statusCode: 200, headers: cors, body: JSON.stringify(out) };
      }
