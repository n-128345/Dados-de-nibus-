export async function handler(event, context) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,OPTIONS', 'Content-Type': 'application/json' };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: cors, body: '' };
  try {
    const r = await fetch('https://dados.mobilidade.rio/gps/brt', { headers: { 'Accept': 'application/json' } });
    if (!r.ok) return { statusCode: 200, headers: cors, body: JSON.stringify({ veiculos: [], error: 'BRT ' + r.status }) };
    const j = await r.json();
    let lista = Array.isArray(j) ? j : (j.veiculos || j.data || j.result || []);
    if (!lista.length && j && typeof j === 'object') { for (const k in j) { if (Array.isArray(j[k])) { lista = j[k]; break; } } }
    const out = lista.slice(0, 1000).map(o => ({
      id_veiculo: o.ordem || o.id_veiculo || o.id || o.codigo || 'BUS',
      latitude: parseFloat(o.latitude ?? o.lat ?? o.latitute),
      longitude: parseFloat(o.longitude ?? o.lon ?? o.lng ?? o.long),
      linha: o.linha || o.route_id || o.servico || '',
      velocidade: o.velocidade || o.speed || 0
    })).filter(x => !isNaN(x.latitude) && !isNaN(x.longitude) && x.latitude !== 0 && x.longitude !== 0);
    return { statusCode: 200, headers: cors, body: JSON.stringify({ veiculos: out, total: out.length }) };
  } catch (e) {
    return { statusCode: 500, headers: cors, body: JSON.stringify({ veiculos: [], error: e.message }) };
  }
}
