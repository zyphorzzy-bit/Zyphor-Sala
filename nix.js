"use strict";
const c=require("./config"),db=require("./storage");
async function request(method,path,body){
 if(!c.nix.baseUrl||!c.nix.token)throw Error("Configure NIX_API_BASE_URL e NIX_API_TOKEN.");
 const r=await fetch(c.nix.baseUrl+path,{method,headers:{Authorization:"Bearer "+c.nix.token,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
 const t=await r.text();let d;try{d=t?JSON.parse(t):{}}catch{d={message:t}}
 if(!r.ok){const p=d.error&&typeof d.error==="object"?d.error:d,details=Array.isArray(p.details)?p.details.map(x=>[x.field||x.path||x.param,x.message||x.error].filter(Boolean).join(": ")).join("; "):"",raw=t?t.slice(0,1800):"(resposta sem corpo)",message=[p.message||p.error||d.message||("Nix HTTP "+r.status),details,(!p.message&&!p.error&&!d.message)?raw:""].filter(Boolean).join(" — "),e=Error(message);e.status=r.status;e.code=p.code||d.code||null;e.details=p.details||null;e.traceId=p.trace_id||d.trace_id||null;e.retryAfter=r.headers.get("retry-after");e.responseBody=raw;throw e}
 return d;
}
async function createRoom(o){
 if(db.get().global.maintenance)throw Error("O sistema está em manutenção. Tente novamente mais tarde.");
 const defaults={gelo_infinito:{name:"Gelo Infinito",configType:"gelo_infinito",enabled:true},"4x4":{name:"4x4",configType:"4x4",enabled:true}},modes={...defaults,...(db.get().global.modes||{})},mode=modes[o.mode];
 if(!mode||mode.enabled===false)throw Error("Este modo está desativado no Dashboard.");
 return request("POST","/rooms",{config_type:mode.configType,password:o.password,start_delay_minutes:Math.max(1,Math.min(10,Number(o.delay)||3)),room_name:"ZYPhor Salas • "+mode.name});
}
async function kick(id,uid){return request("POST","/rooms/"+encodeURIComponent(id)+"/kick",{uid})}
async function start(id){return request("POST","/rooms/"+encodeURIComponent(id)+"/start",{})}
module.exports={request,createRoom,kick,start};