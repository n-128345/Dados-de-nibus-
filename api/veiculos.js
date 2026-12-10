export default async function handler(req, res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET,OPTIONS');
  if(req.method==='OPTIONS') return res.status(200).end();
  try{
    function fmtRio(d){
      var parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false}).formatToParts(d);
      var o={}; parts.forEach(function(p){ o[p.type]=p.value; });
      return o.year+'-'+o.month+'-'+o.day+' '+o.hour+':'+o.minute+':'+o.second;
    }
    var agora=new Date(); var inicio=new Date(agora.getTime()-30*60*1000);
    var url='https://dados.mobilidade.rio/gps/sppo?dataInicial='+encodeURIComponent(fmtRio(inicio))+'&dataFinal='+encodeURIComponent(fmtRio(agora));
    var r=await fetch(url, {headers:{'Accept':'application/json'}});
    if(!r.ok) return res.status(r.status).json({error:'SPPO '+r.status});
    var j=await r.json();
    var lista=Array.isArray(j)?j:(j.veiculos||j.data||j.result||[]);
    if(!lista.length && j && typeof j==='object'){ for(var k in j){ if(Array.isArray(j[k])){ lista=j[k]; break; } } }
    var out=lista.slice(0,1000).map(function(o){ return {id_veiculo:o.id_veiculo||o.id||o.codigo, latitude:parseFloat(o.latitude??o.lat), longitude:parseFloat(o.longitude??o.lon??o.lng), linha:o.linha||o.route_id||o.servico||'', velocidade:o.velocidade||o.speed||0}; }).filter(function(x){ return !isNaN(x.latitude)&&!isNaN(x.longitude); });
    return res.status(200).json({veiculos:out, total:out.length});
  }catch(e){ return res.status(500).json({error:e.message}); }
      }
