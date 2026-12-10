export async function handler(event, context) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,OPTIONS', 'Content-Type': 'application/json' };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: cors, body: '' };
  try {
    function fmtRio(d, iso) {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d);
      const o = {}; p.forEach(x => o[x.type] = x.value);
      if (iso) return o.year + '-' + o.month + '-' + o.day + 'T' + o.hour + ':' + o.minute + ':' + o.second;
      return o.year + '-' + o.month + '-' + o.day + ' ' + o.hour + ':' + o.minute + ':' + o.second;
    }
    const agora = new Date();
    const inicio = new Date(agora.getTime() - 30*60*1000);
    const urls = [
      'https://dados.mobilidade.rio/gps/sppo',
      'https://dados.mobilidade.rio/gps/sppo?dataInicial=' + encodeURIComponent(fmtRio(inicio)) + '&dataFinal=' + encodeURIComponent(fmtRio(agora)),
      'https://dados.mobilidade.rio/gps/sppo?dataInicial=' + encodeURIComponent(fmtRio(inicio, true)) + '&dataFinal=' + encodeURIComponent(fmtRio(agora, true))
    ];
    let j = null, ultimoErro = '';
    for (const url of urls) {
      try {
        const r = await fetch(url, { headers: { 'Accept': 'application/json' } });
        if (!r.ok) { ultimoErro = 'SPPO ' + r.status + ' em ' + url; continue; }
        j = await r.json();
        break;
      } catch (e) { ultimoErro = e.message; }
    }
    if (!j) return { statusCode: 200, headers: cors, body: JSON.stringify({ veiculos: [], error: ultimoErro }) };
    let lista = Array.isArray(j) ? j : (j.veiculos || j.data || j.result || []);
    if (!lista.length && j && typeof j === 'object') { for (const k in j) { if (Array.isArray(j[k])) { lista = j[k]; break; } } }
    const out = lista.slice(0, 1000).map(o => ({ id_veiculo: o.id_veiculo || o.id || o.codigo, latitude: parseFloat(o.latitude ?? o.lat), longitude: parseFloat(o.longitude ?? o.lon ?? o.lng), linha: o.linha || o.route_id || o.servico || '', velocidade: o.velocidade || o.speed || 0 })).filter(x => !isNaN(x.latitude) && !isNaN(x.longitude));
    return { statusCode: 200, headers: cors, body: JSON.stringify({ veiculos: out, total: out.length }) };
  } catch (e) {
    return { statusCode: 500, headers: cors, body: JSON.stringify({ veiculos: [], error: e.message }) };
  }
}
