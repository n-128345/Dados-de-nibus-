export async function handler(event, context) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,OPTIONS', 'Content-Type': 'application/json' };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: cors, body: '' };
  try {
    const r = await fetch('https://dados.mobilidade.rio/gtfs/realtime', { headers: { 'Accept': '*/*' } });
    if (!r.ok) return { statusCode: 200, headers: cors, body: JSON.stringify({ veiculos: [], error: 'GTFS ' + r.status }) };
    const buf = new Uint8Array(await r.arrayBuffer());
    let pos = 0;
    function varint() { let shift = 0, val = 0; while (pos < buf.length) { const b = buf[pos++]; val |= (b & 0x7f) << shift; if (!(b & 0x80)) break; shift += 7; } return val >>> 0; }
    function bytes(n) { const s = buf.slice(pos, pos + n); pos += n; return s; }
    function skip(wire) { if (wire === 0) varint(); else if (wire === 1) pos += 8; else if (wire === 2) { const n = varint(); pos += n; } else if (wire === 5) pos += 4; else pos = buf.length; }
    function f32() { const v = new DataView(buf.buffer, buf.byteOffset + pos, 4).getFloat32(0, true); pos += 4; return v; }
    function f64() { const v = new DataView(buf.buffer, buf.byteOffset + pos, 8).getFloat64(0, true); pos += 8; return v; }
    function text(n) { return new TextDecoder().decode(bytes(n)); }
    const veiculos = [];
    while (pos < buf.length) {
      const tag = varint(); const field = tag >> 3; const wire = tag & 7;
      if (field === 2 && wire === 2) {
        const end = varint() + pos; let route_id = '', vid = '', lat = NaN, lon = NaN, speed = 0;
        while (pos < end) {
          const t2 = varint(); const f2 = t2 >> 3; const w2 = t2 & 7;
          if (f2 === 2 && w2 === 2) {
            const e2 = varint() + pos;
            while (pos < e2) {
              const t3 = varint(); const f3 = t3 >> 3; const w3 = t3 & 7;
              if (f3 === 1 && w3 === 2) { const e3 = varint() + pos; while (pos < e3) { const t4 = varint(); const f4 = t4 >> 3; const w4 = t4 & 7; if (f4 === 3 && w4 === 2) { const n = varint(); route_id = text(n); } else skip(w4); } }
              else if (f3 === 2 && w3 === 2) { const e3 = varint() + pos; while (pos < e3) { const t4 = varint(); const f4 = t4 >> 3; const w4 = t4 & 7; if (f4 === 1 && (w4 === 5 || w4 === 1)) lat = (w4 === 5 ? f32() : f64()); else if (f4 === 2 && (w4 === 5 || w4 === 1)) lon = (w4 === 5 ? f32() : f64()); else if (f4 === 4 && w4 === 5) speed = f32(); else if (f4 === 4 && w4 === 1) speed = f64(); else if (f4 === 4 && w4 === 0) speed = varint(); else skip(w4); } }
              else if (f3 === 8 && w3 === 2) { const e3 = varint() + pos; while (pos < e3) { const t4 = varint(); const f4 = t4 >> 3; const w4 = t4 & 7; if ((f4 === 1 || f4 === 2) && w4 === 2) { const n = varint(); vid = text(n); } else skip(w4); } }
              else skip(w3);
            }
          } else skip(w2);
        }
        if (!isNaN(lat) && !isNaN(lon) && lat !== 0 && lon !== 0) veiculos.push({ id_veiculo: vid || 'BUS', latitude: lat, longitude: lon, linha: route_id, velocidade: speed });
      } else skip(wire);
    }
    return { statusCode: 200, headers: cors, body: JSON.stringify({ veiculos, total: veiculos.length }) };
  } catch (e) { return { statusCode: 500, headers: cors, body: JSON.stringify({ veiculos: [], error: e.message }) }; }
                                        }
