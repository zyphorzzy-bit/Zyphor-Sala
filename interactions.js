"use strict";
const {MessageFlags,ModalBuilder,TextInputBuilder,TextInputStyle,ActionRowBuilder,EmbedBuilder,StringSelectMenuBuilder,ChannelSelectMenuBuilder,ChannelType,ButtonBuilder,ButtonStyle}=require("discord.js");
const db=require("./storage"),nix=require("./nix"),pay=require("./payments"),panels=require("./panels"),c=require("./config"),utils=require("./utils");
const eph=MessageFlags.Ephemeral;
function modalText(id,label,value,placeholder){return new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId(id).setLabel(label).setStyle(TextInputStyle.Short).setRequired(true).setValue(value||"").setPlaceholder(placeholder||""))}
async function handle(i){
 if(i.isChatInputCommand()){
  
  if(i.commandName==="painel-owner"){if(i.user.id!==c.ownerId)return i.reply({content:"Apenas o proprietário.",flags:eph});return i.reply({...panels.owner(),flags:eph})}
  if(i.commandName==="criar"){
   if(!i.guildId)return i.reply({content:"Use em um servidor.",flags:eph});
   if(db.user(i.user.id).credits<1)return i.reply({content:"Saldo insuficiente. Use **!saldo** para consultar seus créditos.",flags:eph});
   return i.reply({content:"Selecione o modo da sala:",components:[new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("room:mode").setPlaceholder("Modo").addOptions([{label:"1x1 • Gelo Infinito",value:"gelo_infinito"},{label:"4x4",value:"4x4"}]))],flags:eph});
  }
 }
 if(i.isStringSelectMenu()&&i.customId==="room:mode"){
  const mode=i.values[0];if(!["gelo_infinito","4x4"].includes(mode))return i.reply({content:"Modo inválido.",flags:eph});
  const m=new ModalBuilder().setCustomId("room:create:"+mode).setTitle("Criar sala");
  const prefs=db.user(i.user.id);m.addComponents(modalText("password","Senha da sala",prefs.fixedPassword||"","4 a 12 caracteres"),modalText("delay","Tempo até iniciar (1–10 minutos)",String(prefs.startDelayMinutes||3)));
  return i.showModal(m);
 }
 if(i.isModalSubmit()&&i.customId.startsWith("room:create:")){
  const mode=i.customId.slice("room:create:".length),password=i.fields.getTextInputValue("password").trim(),delay=Number(i.fields.getTextInputValue("delay"));
  if(!["gelo_infinito","4x4"].includes(mode))return i.reply({content:"Modo inválido.",flags:eph});
  if(password.length<4||password.length>12)return i.reply({content:"A senha deve ter entre 4 e 12 caracteres.",flags:eph});
  if(!Number.isInteger(delay)||delay<1||delay>10)return i.reply({content:"Atraso inválido. Use de 1 a 10 minutos.",flags:eph});
  if(db.user(i.user.id).credits<1)return i.reply({content:"Saldo insuficiente.",flags:eph});
  await i.deferReply({flags:eph});
  try{
   const data=await nix.createRoom({mode,password,delay}),r=data.room||data,id=r.session_id||r.room_id||r.id;
   if(!id)throw Error("Resposta da Nix sem identificador de sala.");
   db.update(s=>{const a=s.users[i.user.id]||(s.users[i.user.id]={credits:0,purchased:0,used:0,fixedPassword:"",startDelayMinutes:3});if(a.credits<1)throw Error("Crédito indisponível.");a.credits--;a.used++;a.fixedPassword=password;a.startDelayMinutes=delay;s.rooms[id]={id,ownerId:i.user.id,mode,guildId:i.guildId,status:"created",confirmations:[],createdAt:Date.now()}});
   const chId=db.guild(i.guildId).roomChannelId,ch=chId?await i.guild.channels.fetch(chId).catch(()=>null):i.channel;
   db.update(s=>{if(s.rooms[id])s.rooms[id].password=r.password||password});
   if(ch?.isTextBased())await ch.send({embeds:[new EmbedBuilder().setColor(0x25292e).setTitle("ZYPhor Salas • Sala criada").setDescription("Criador: <@"+i.user.id+">\nModo: "+(mode==="gelo_infinito"?"1x1 • Gelo Infinito":"4x4")+"\nID: ||"+id+"||\n\nO painel de controle foi enviado em mensagem privada ao criador.")]});
   await utils.notify(i.client,i.guildId,"room","🆕 Sala criada\nCriador: "+i.user.tag+" (<@"+i.user.id+">)\nModo: "+mode+"\nID: "+id);await utils.log(i.client,i.guildId,"Sala "+id+" criada por "+i.user.tag+" ("+mode+").");
   return i.editReply({content:"Sala criada com sucesso! Este painel é privado e somente você pode usar os controles.",...panels.room({...db.get().rooms[id],id})});
  }catch(e){console.error("[Nix]",e);return i.editReply("Falha ao criar sala: "+e.message)}
 }
 if(i.isButton()&&i.customId.startsWith("room:")){
  const parts=i.customId.split(":"),action=parts[1],id=parts.slice(2).join(":"),r=db.get().rooms[id];
  if(!r)return i.reply({content:"Sala não encontrada.",flags:eph});
  if(i.user.id!==r.ownerId)return i.reply({content:"Somente quem criou esta sala pode usar o painel.",flags:eph});
  if(action==="id")return i.reply({content:"ID da sala (toque e segure para copiar):\n`"+id+"`",flags:eph});
  if(action==="password")return i.reply({content:"Senha da sala (toque e segure para copiar):\n`"+(r.password||"Não disponível")+"`",flags:eph});
  if(action==="start"){
   if(r.status==="started")return i.reply({content:"Esta sala já foi iniciada.",flags:eph});
   await i.deferReply({flags:eph});
   try{await nix.start(id);db.update(s=>{if(s.rooms[id]){s.rooms[id].status="started";s.rooms[id].startedAt=Date.now()}});await utils.log(i.client,r.guildId,"Sala "+id+" iniciada pelo criador "+i.user.tag+".");return i.editReply({content:"Solicitação de início enviada à Nix.",...panels.room(db.get().rooms[id])});}
   catch(e){return i.editReply("A Nix não conseguiu iniciar a sala: "+e.message)}
  }
  if(action==="kick"){
   const m=new ModalBuilder().setCustomId("room:kick:"+id).setTitle("Expulsar jogador");m.addComponents(modalText("uid","ID do jogador",""));return i.showModal(m);
  }
  if(["go","gg","g"].includes(action)){
   if(r.status==="started")return i.reply({content:"A sala já foi iniciada.",flags:eph});
   if(r.confirmations.includes(i.user.id))return i.reply({content:"Sua confirmação já foi registrada.",flags:eph});
   db.update(s=>{const x=s.rooms[id];if(x.status==="started")return;if(!x.confirmations.includes(i.user.id))x.confirmations.push(i.user.id)});
   const latest=db.get().rooms[id],count=latest.confirmations.length;
   if(count>=2){
    await i.deferReply({flags:eph});
    try{await nix.start(id);db.update(s=>{if(s.rooms[id]){s.rooms[id].status="started";s.rooms[id].startedAt=Date.now()}});await utils.log(i.client,r.guildId,"Sala "+id+" iniciada após duas confirmações.");return i.editReply("Duas confirmações recebidas. Solicitação de início enviada à Nix.")}
    catch(e){return i.editReply("Confirmações registradas, mas a Nix não iniciou a sala: "+e.message)}
   }
   return i.reply({content:"Confirmação registrada ("+count+"/2).",flags:eph});
  }
 }
 if(i.isModalSubmit()&&i.customId.startsWith("room:kick:")){
  const id=i.customId.slice("room:kick:".length),r=db.get().rooms[id];if(!r||i.user.id!==r.ownerId)return i.reply({content:"Somente o criador pode expulsar.",flags:eph});
  const uid=i.fields.getTextInputValue("uid").trim();if(!/^\d{5,25}$/.test(uid))return i.reply({content:"ID de jogador inválido.",flags:eph});
  await i.deferReply({flags:eph});try{await nix.kick(id,uid);await utils.log(i.client,r.guildId,"Pedido de expulsão na sala "+id+" para UID "+uid+".");return i.editReply("Solicitação de expulsão enviada à Nix para o jogador "+uid+".")}catch(e){return i.editReply("A Nix recusou a expulsão: "+e.message)}
 }
 if(i.isStringSelectMenu()&&i.customId==="own:notify:guild"){
  if(i.user.id!==c.ownerId)return i.reply({content:"Apenas o proprietário.",flags:eph});
  const guildId=i.values[0],g=i.client.guilds.cache.get(guildId);if(!g)return i.reply({content:"Servidor não encontrado.",flags:eph});
  const choices=[{label:"Compras confirmadas",value:"purchase",emoji:{id:c.emojis.confirmar}},{label:"Salas criadas",value:"room",emoji:{id:c.emojis.sala}},{label:"Eventos do sistema",value:"system",emoji:{id:c.emojis.infor}}];
  const cfg=db.guild(guildId);return i.reply({...panels.notifyGuild(g.name,cfg),components:[new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("own:notify:type:"+guildId).setPlaceholder("Escolher categoria de notificação").addOptions(choices))],flags:eph});
 }
 if(i.isStringSelectMenu()&&i.customId.startsWith("own:notify:type:")){
  if(i.user.id!==c.ownerId)return i.reply({content:"Apenas o proprietário.",flags:eph});
  const guildId=i.customId.slice("own:notify:type:".length),type=i.values[0];if(!["purchase","room","system"].includes(type))return i.reply({content:"Tipo inválido.",flags:eph});
  return i.reply({content:"**"+({purchase:"🛒 COMPRAS CONFIRMADAS",room:"🎮 SALAS CRIADAS",system:"📋 EVENTOS DO SISTEMA"}[type])+"**\\nEscolha o canal de texto que receberá esses registros.",components:[new ActionRowBuilder().addComponents(new ChannelSelectMenuBuilder().setCustomId("own:notify:channel:"+guildId+":"+type).setPlaceholder("Selecionar canal de destino").setChannelTypes(ChannelType.GuildText).setMinValues(1).setMaxValues(1))],flags:eph});
 }
 if(i.isChannelSelectMenu()&&i.customId.startsWith("own:notify:channel:")){
  if(i.user.id!==c.ownerId)return i.reply({content:"Apenas o proprietário.",flags:eph});
  const [, , ,guildId,type]=i.customId.split(":"),channelId=i.values[0],g=i.client.guilds.cache.get(guildId),ch=await i.client.channels.fetch(channelId).catch(()=>null);
  if(!g||!ch||ch.guildId!==guildId||!ch.isTextBased()||!["purchase","room","system"].includes(type))return i.reply({content:"Servidor ou canal inválido.",flags:eph});
  const key=type==="purchase"?"purchaseLogChannelId":type==="room"?"roomLogChannelId":"systemLogChannelId";
  db.update(s=>{s.guilds[guildId]={...db.guild(guildId),[key]:channelId}});
  return i.reply({embeds:[new EmbedBuilder().setColor(0x13c8d4).setTitle("ZYPhor Salas • Notificações atualizadas").setDescription("**Servidor:** "+g.name+"\\n**Categoria:** "+({purchase:"Compras confirmadas",room:"Salas criadas",system:"Eventos do sistema"}[type])+"\\n**Canal:** <#"+channelId+">").setFooter({text:"Configuração salva no data.json"})],flags:eph});
 }
 if(i.isStringSelectMenu()&&i.customId==="own:publish:guild"){
  if(i.user.id!==c.ownerId)return i.reply({content:"Apenas o proprietário.",flags:eph});
  const guildId=i.values[0],g=i.client.guilds.cache.get(guildId);if(!g)return i.reply({content:"Servidor não encontrado.",flags:eph});
  return i.reply({content:"Servidor: **"+g.name+"**\\nAgora selecione o canal de texto onde o painel de vendas será publicado.",components:[new ActionRowBuilder().addComponents(new ChannelSelectMenuBuilder().setCustomId("own:publish:channel:"+guildId).setPlaceholder("Selecionar canal de vendas").setChannelTypes(ChannelType.GuildText).setMinValues(1).setMaxValues(1))],flags:eph});
 }
 if(i.isChannelSelectMenu()&&i.customId.startsWith("own:publish:channel:")){
  if(i.user.id!==c.ownerId)return i.reply({content:"Apenas o proprietário.",flags:eph});
  const guildId=i.customId.slice("own:publish:channel:".length),channelId=i.values[0],g=i.client.guilds.cache.get(guildId),ch=await i.client.channels.fetch(channelId).catch(()=>null);
  if(!g||!ch||ch.guildId!==guildId||!ch.isTextBased())return i.reply({content:"Servidor ou canal inválido.",flags:eph});
  try{const sent=await ch.send(panels.buy(db.get().global.roomPriceCents));db.update(s=>{s.global.salesPanelGuildId=guildId;s.global.salesPanelChannelId=channelId;s.global.salesPanelMessageId=sent.id});return i.reply({content:"Painel de vendas publicado em <#"+channelId+"> no servidor **"+g.name+"**.",flags:eph})}catch(e){return i.reply({content:"Não consegui publicar. Confira se o bot tem permissão de ver o canal e enviar mensagens.",flags:eph})}
 }
 if(i.isButton()&&i.customId==="buy:settings"){
  const u=db.user(i.user.id),m=new ModalBuilder().setCustomId("buy:settings").setTitle("Configurar minhas salas");
  m.addComponents(modalText("password","Senha fixa (4–12 caracteres)",u.fixedPassword||"","Aplicada como padrão nas suas salas"),modalText("delay","Tempo até iniciar (1–10 minutos)",String(u.startDelayMinutes||3),"Tempo de início em minutos"));
  return i.showModal(m);
 }
 if(i.isModalSubmit()&&i.customId==="buy:settings"){
  const password=i.fields.getTextInputValue("password").trim(),delay=Number(i.fields.getTextInputValue("delay"));
  if(password.length<4||password.length>12||!Number.isInteger(delay)||delay<1||delay>10)return i.reply({content:"Senha inválida ou tempo fora do intervalo de 1 a 10 minutos.",flags:eph});
  db.update(s=>{const u=s.users[i.user.id]||(s.users[i.user.id]={credits:0,purchased:0,used:0});u.fixedPassword=password;u.startDelayMinutes=delay});
  return i.reply({content:"Suas configurações pessoais foram salvas. Elas serão usadas como padrão ao criar salas.",flags:eph});
 }
 if(i.isButton()&&i.customId==="buy:open"){
  const price=db.get().global.roomPriceCents,min=Math.max(1,Math.ceil(100/price)),max=Math.floor(300000/price);
  if(max<min)return i.reply({content:"O preço atual não permite gerar uma cobrança válida na A4therPay.",flags:eph});
  const m=new ModalBuilder().setCustomId("buy:quantity").setTitle("Comprar salas");
  m.addComponents(modalText("quantity","Quantidade de salas (mín. "+min+" / máx. "+max+")",String(Math.min(Math.max(min,100),max)),"Digite quantas salas deseja comprar"));
  return i.showModal(m);
 }
 if(i.isModalSubmit()&&i.customId==="buy:quantity"){
  const q=Number(i.fields.getTextInputValue("quantity").trim()),unit=db.get().global.roomPriceCents,total=q*unit,min=Math.max(1,Math.ceil(100/unit)),max=Math.floor(300000/unit);
  if(!Number.isSafeInteger(q)||q<min||q>max)return i.reply({content:"Quantidade inválida. Neste preço, você pode comprar de "+min+" até "+max+" salas por cobrança.",flags:eph});
  await i.deferReply({flags:eph});
  try{const {charge}=await pay.createCharge(i.user.id,q,unit),pix=charge.pix_copy_paste||charge.qr_code||"Código PIX não retornado";return i.editReply("**Cobrança criada • "+utils.money(total)+"**\nQuantidade: "+q+" sala(s)\nPIX copia e cola:\n"+pix)}
  catch(e){return i.editReply("Não foi possível criar o PIX: "+e.message)}
 }
 if(i.isButton()&&i.customId.startsWith("own:")){
  if(i.user.id!==c.ownerId)return i.reply({content:"Apenas o proprietário.",flags:eph});
  if(i.customId==="own:sales"){const a=Object.values(db.get().purchases);return i.reply({content:"Cobranças: "+a.length+" • Pagas: "+a.filter(x=>x.status==="paid").length+" • Pendentes: "+a.filter(x=>x.status!=="paid").length,flags:eph})}
  if(i.customId==="own:notify"){const guilds=[...i.client.guilds.cache.values()].slice(0,25);if(!guilds.length)return i.reply({content:"O bot ainda não está em nenhum servidor.",flags:eph});return i.reply({content:"**CANAIS DE NOTIFICAÇÕES**\\nSelecione o servidor para ver e configurar cada destino:",components:[new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("own:notify:guild").setPlaceholder("Selecionar servidor").addOptions(guilds.map(g=>({label:g.name.slice(0,100),value:g.id}))))],flags:eph})}
  if(i.customId==="own:publish"){const guilds=[...i.client.guilds.cache.values()].slice(0,25);if(!guilds.length)return i.reply({content:"O bot ainda não está em nenhum servidor.",flags:eph});return i.reply({content:"**Publicar painel de vendas**\\nEscolha o servidor onde a loja será publicada:",components:[new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("own:publish:guild").setPlaceholder("Selecionar servidor").addOptions(guilds.map(g=>({label:g.name.slice(0,100),value:g.id}))))],flags:eph})}
  if(i.customId==="own:grant"){const m=new ModalBuilder().setCustomId("own:grant").setTitle("Conceder créditos");m.addComponents(modalText("user","ID do usuário",""),modalText("qty","Quantidade","1"));return i.showModal(m)}
  if(i.customId==="own:price"){const m=new ModalBuilder().setCustomId("own:price").setTitle("Preço por sala");m.addComponents(modalText("price","Preço em reais (mínimo 0,01)",(db.get().global.roomPriceCents/100).toFixed(2).replace(".",",")));return i.showModal(m)}
 }
 if(i.isModalSubmit()&&i.customId==="own:grant"){
  if(i.user.id!==c.ownerId)return i.reply({content:"Apenas o proprietário.",flags:eph});
  const uid=i.fields.getTextInputValue("user").trim(),qty=Number(i.fields.getTextInputValue("qty"));
  if(!/^\d{17,20}$/.test(uid)||!Number.isInteger(qty)||qty<1||qty>10000)return i.reply({content:"ID ou quantidade inválida.",flags:eph});
  db.update(s=>{const a=s.users[uid]||(s.users[uid]={credits:0,purchased:0,used:0});a.credits+=qty;a.purchased+=qty});
  return i.reply({content:qty+" crédito(s) concedido(s) para <@"+uid+">.",flags:eph});
 }
 if(i.isModalSubmit()&&i.customId==="own:price"){
  if(i.user.id!==c.ownerId)return i.reply({content:"Apenas o proprietário.",flags:eph});
  const raw=i.fields.getTextInputValue("price").trim().replace(",", "."),value=Number(raw),cents=Math.round(value*100);
  if(!Number.isFinite(value)||!Number.isInteger(cents)||cents<1||cents>300000)return i.reply({content:"Preço inválido. Informe de R$ 0,01 a R$ 3.000,00.",flags:eph});
  db.update(s=>{s.global.roomPriceCents=cents});
  const cfg=db.get().global;
  if(cfg.salesPanelChannelId&&cfg.salesPanelMessageId){const ch=await i.client.channels.fetch(cfg.salesPanelChannelId).catch(()=>null);const msg=ch?.isTextBased()?await ch.messages.fetch(cfg.salesPanelMessageId).catch(()=>null):null;if(msg)await msg.edit(panels.buy(cents)).catch(()=>{});}
  return i.reply({content:"Preço atualizado: "+utils.money(cents)+" por sala. A loja publicada foi atualizada automaticamente. A4therPay exige cobrança mínima de R$ 1,00; a quantidade mínima do pacote é ajustada.",flags:eph});
 }
 if(i.isButton()&&i.customId==="cfg:channels")return i.reply({content:"Configure canais usando /config.",flags:eph});
 if(i.isButton()&&i.customId==="cfg:managers")return i.reply({content:"Gerentes ainda precisam ser configurados pelo módulo de equipe.",flags:eph});
}
module.exports={handle};
