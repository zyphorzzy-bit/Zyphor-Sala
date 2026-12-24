"use strict";
const c=require("./config");
async function request(method,path,body){
 if(!c.nix.baseUrl||!c.nix.token)throw Error("Configure NIX_API_BASE_URL e NIX_API_TOKEN.");
 const r=await fetch(c.nix.baseUrl+path,{method,headers:{Authorization:"Bearer "+c.nix.token,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
 const t=await r.text();let d;try{d=t?JSON.parse(t):{}}catch{d={message:t}}
 if(!r.ok){const e=Error(d.message||d.error||("Nix HTTP "+r.status));e.status=r.status;e.retryAfter=r.headers.get("retry-after");throw e}
 return d;
}
async function createRoom(o){
 const modes={gelo_infinito:"Gelo Infinito", "4x4":"4x4"};
 if(!modes[o.mode])throw Error("Modo de sala inválido.");
 // O modo personalizado e seus parâmetros ficam configurados no painel da Nix.
 return request("POST","/rooms",{config_type:"zyphorsala",password:o.password,start_delay:Math.max(1,Math.min(10,Number(o.delay)||3)),room_name:"ZYPhor Salas • "+modes[o.mode]});
}
async function kick(id,uid){return request("POST","/rooms/"+encodeURIComponent(id)+"/kick",{uid})}
async function start(id){return request("POST","/rooms/"+encodeURIComponent(id)+"/start",{})}
module.exports={request,createRoom,kick,start};
