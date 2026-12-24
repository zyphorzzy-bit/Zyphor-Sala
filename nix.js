"use strict";
const c=require("./config");
async function request(method,path,body){
 if(!c.nix.baseUrl||!c.nix.token)throw Error("Configure NIX_API_BASE_URL e NIX_API_TOKEN.");
 const r=await fetch(c.nix.baseUrl+path,{method,headers:{Authorization:"Bearer "+c.nix.token,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
 const t=await r.text();let d;try{d=t?JSON.parse(t):{}}catch{d={message:t}}
 if(!r.ok){const payload=d.error&&typeof d.error==="object"?d.error:d;const details=Array.isArray(payload.details)?payload.details.map(x=>[x.field||x.path||x.param,x.message||x.error].filter(Boolean).join(": ")).join("; "):"";const raw=t&&t.length? t.slice(0,1800):"(resposta sem corpo)";const message=[payload.message||payload.error||d.message||("Nix HTTP "+r.status),details,(!payload.message&&!payload.error&&!d.message)?raw:""].filter(Boolean).join(" — ");const e=Error(message);e.status=r.status;e.code=payload.code||d.code||null;e.details=payload.details||null;e.traceId=payload.trace_id||d.trace_id||null;e.retryAfter=r.headers.get("retry-after");e.responseBody=raw;throw e}
 return d;
}
async function createRoom(o){
 const modes={
  gelo_infinito:{name:"Gelo Infinito",configType:"gelo_infinito"},
  "4x4":{name:"4x4",configType:"4x4"}
 };
 const mode=modes[o.mode];
 if(!mode)throw Error("Modo de sala inválido.");
 // Mapa e regras já ficam salvos no modo da Nix.
 return request("POST","/rooms",{config_type:mode.configType,password:o.password,start_delay_minutes:Math.max(1,Math.min(10,Number(o.delay)||3)),room_name:"ZYPhor Salas • "+mode.name});
}
async function kick(id,uid){return request("POST","/rooms/"+encodeURIComponent(id)+"/kick",{uid})}
async function start(id){return request("POST","/rooms/"+encodeURIComponent(id)+"/start",{})}
module.exports={request,createRoom,kick,start};
