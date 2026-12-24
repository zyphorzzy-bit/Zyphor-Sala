"use strict";
const fs=require("node:fs"),path=require("node:path"),config=require("./config");
const file=path.resolve(config.dataFile);const defaults=()=>({version:2,users:{},guilds:{},rooms:{},purchases:{},deliveries:{},global:{roomPriceCents:100,maintenance:false,vipGuildId:"",vipRoleId:"",salesPanelGuildId:"",salesPanelChannelId:"",salesPanelMessageId:""}});
let state;function normalize(x){const d=defaults();return {...d,...(x||{}),users:x?.users||{},guilds:x?.guilds||{},rooms:x?.rooms||{},purchases:x?.purchases||{},deliveries:x?.deliveries||{},global:{...d.global,...(x?.global||{})}}}
function load(){try{state=normalize(JSON.parse(fs.readFileSync(file,"utf8")))}catch(e){if(e.code!=="ENOENT")console.error("[Storage] JSON inválido:",e.message);state=defaults();save()}return state}
function get(){if(!state)load();return state}function save(){fs.mkdirSync(path.dirname(file),{recursive:true});const tmp=file+".tmp";fs.writeFileSync(tmp,JSON.stringify(state,null,2));fs.renameSync(tmp,file)}
function update(fn){const s=get(),r=fn(s);if(r&&typeof r.then==="function")throw Error("Mutação do storage deve ser síncrona");save();return r===undefined?s:r}
function user(id){return get().users[id]||{credits:0,purchased:0,used:0}}function guild(id){return get().guilds[id]||{managerIds:[],roomChannelId:"",purchaseChannelId:"",salesLogChannelId:"",purchaseLogChannelId:"",roomLogChannelId:"",systemLogChannelId:""}}
module.exports={load,get,save,update,user,guild,getGuild:guild,updateGuild(id,fn){return update(s=>{s.guilds[id]=fn({...guild(id)});return s.guilds[id]})}};