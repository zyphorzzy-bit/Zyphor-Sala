"use strict";
const {Client,GatewayIntentBits,Partials,REST,Routes,SlashCommandBuilder,ActivityType}=require("discord.js"),c=require("./config"),db=require("./storage"),ix=require("./interactions"),payments=require("./payments");
if(!c.discordToken)throw Error("Configure DISCORD_TOKEN.");db.load();
const slash=[new SlashCommandBuilder().setName("criar").setDescription("Criar uma sala Free Fire")];
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers,GatewayIntentBits.GuildMessages,GatewayIntentBits.DirectMessages,GatewayIntentBits.MessageContent],partials:[Partials.Channel]});
client.once("clientReady",async()=>{console.log("[ZYPhor Salas] Online como "+client.user.tag);if(c.clientId)try{await new REST({version:"10"}).setToken(c.discordToken).put(Routes.applicationCommands(c.clientId),{body:slash.map(x=>x.toJSON())});console.log("[ZYPhor Salas] Comandos registrados.")}catch(e){console.error("[Slash]",e)}payments.startWebhook(client);client.user.setActivity("ZYPhor Salas • /criar",{type:ActivityType.Playing})});
client.on("interactionCreate",async i=>{try{await ix.handle(i)}catch(e){console.error("[Interaction]",e);if(i.isRepliable()&&!i.replied&&!i.deferred)await i.reply({content:"Erro interno. Consulte os logs.",ephemeral:true}).catch(()=>{});else if(i.isRepliable()&&i.deferred)await i.editReply("Erro interno. Consulte os logs.").catch(()=>{})}});
client.on("messageCreate",async m=>{
 if(m.author.bot)return;
 const command=m.content.trim().toLowerCase();
 if(command==="!saldo"){const u=db.user(m.author.id);return m.reply(require("./panels").balance(u))}
 if(command==="!painel"||command==="!painel owner"){if(m.author.id!==c.ownerId)return m.reply("Apenas o proprietário global pode abrir o Owner Panel.");return m.reply({...require("./panels").owner()})}
 if(command==="!c"||command==="!c gl"){
  // !c gl = Gelo Infinito; !c = 4x4
  const selectedMode=command==="!c gl"?"gelo_infinito":"4x4";
  if(db.user(m.author.id).credits<1)return m.reply("Saldo insuficiente. Use **!saldo** para consultar seus créditos.");
  const prefs=db.user(m.author.id),password=prefs.fixedPassword||String(Math.floor(100000+Math.random()*900000));
  const delay=Number.isInteger(Number(prefs.startDelayMinutes))&&Number(prefs.startDelayMinutes)>=1&&Number(prefs.startDelayMinutes)<=10?Number(prefs.startDelayMinutes):3;
  const notice=await m.reply("⏳ Preparando sua sala...");
  try{
   const data=await require("./nix").createRoom({mode:selectedMode,password,delay}),r=data.room||data;
   const id=r.session_id||r.sessionId||r.id||r.roomId||r.room_id;
   if(!id)throw Error("A Nix não retornou um identificador de sala.");
   const roomCode=r.room_id!=null&&String(r.room_id)!==String(id)?String(r.room_id):(r.short_code||r.room_code||r.code||r.shortCode||"");
   const inviteLink=r.invite_link||r.inviteLink||r.invite_url||r.inviteUrl||"";
   db.update(s=>{
    const a=s.users[m.author.id]||(s.users[m.author.id]={credits:0,purchased:0,used:0,fixedPassword:"",startDelayMinutes:3});
    if(a.credits<1)throw Error("Crédito indisponível.");
    a.credits--;a.used++;
    s.rooms[id]={id,roomCode,inviteLink,ownerId:m.author.id,mode:selectedMode,guildId:m.guild?.id||null,status:"created",password:r.password||password,startDelayMinutes:delay,confirmations:[],createdAt:Date.now()};
   });
   const room=db.get().rooms[id];
   await notice.edit({content:"",...require("./panels").room(room)});
   if(m.guild){
    await require("./utils").notify(client,m.guild.id,"room","Sala criada por "+m.author.tag+" • Modo: "+selectedMode+(roomCode?" • Código: "+roomCode:""));
    await require("./utils").log(client,m.guild.id,"Sala "+id+" criada por "+m.author.tag+" ("+selectedMode+").");
   }
  }catch(e){console.error("[Prefix create]",e);await notice.edit("Não foi possível criar a sala: "+e.message).catch(()=>{})}
 }
});
client.on("error",e=>console.error("[Discord]",e));client.login(c.discordToken);