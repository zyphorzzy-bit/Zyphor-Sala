"use strict";
const config=require("./config");function money(c){return new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format((Number(c)||0)/100)}
function canManage(g,m,s){return !!(m?.permissions?.has("Administrator")||g?.ownerId===m?.id||m?.id===config.ownerId||(s?.managerIds||[]).some(id=>id===m?.id||m?.roles?.cache?.has(id)))}
async function log(client,gid,msg){const id=require("./storage").guild(gid).systemLogChannelId;if(!id)return;const ch=await client.channels.fetch(id).catch(()=>null);if(ch?.isTextBased())await ch.send({content:String(msg).slice(0,1900)}).catch(()=>{})}
module.exports={money,canManage,log};