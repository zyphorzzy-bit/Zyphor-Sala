"use strict";
const config=require("./config");function money(c){return new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format((Number(c)||0)/100)}
function canManage(g,m,s){return !!(m?.permissions?.has("Administrator")||g?.ownerId===m?.id||m?.id===config.ownerId||(s?.managerIds||[]).some(id=>id===m?.id||m?.roles?.cache?.has(id)))}
async function sendTo(client,id,msg){if(!id)return;const ch=await client.channels.fetch(id).catch(()=>null);if(ch?.isTextBased())await ch.send({content:String(msg).slice(0,1900)}).catch(()=>{})}
async function log(client,gid,msg){return sendTo(client,require("./storage").guild(gid).systemLogChannelId,msg)}
async function notify(client,gid,type,msg){const g=require("./storage").guild(gid);const id=type==="purchase"?g.purchaseLogChannelId:type==="room"?g.roomLogChannelId:g.systemLogChannelId;return sendTo(client,id,msg)}
module.exports={money,canManage,log,notify};