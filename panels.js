"use strict";
const {EmbedBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require("discord.js");
const c=require("./config"),db=require("./storage"),utils=require("./utils");
const CYAN=0x13c8d4,DARK=0x20252b,WHITE=0xf2f4f5;
const em=n=>c.emojis[n]?{id:c.emojis[n]}:undefined;
const tag=n=>c.emojis[n]?"<:"+n+":"+c.emojis[n]+">":"";
const title=(n,t)=>[tag(n),t].filter(Boolean).join("  ");
function balance(u){
 const credits=Number(u.credits)||0,used=Number(u.used)||0,purchased=Number(u.purchased)||0;
 return {embeds:[new EmbedBuilder().setColor(CYAN).setTitle(title("saldo","ZYPhor Salas • Minha conta")).setDescription("Confira seu saldo e o histórico de utilização da sua conta.").addFields(
 {name:title("saldo","Créditos disponíveis"),value:"**"+credits.toLocaleString("pt-BR")+"**",inline:true},
 {name:title("estatstica","Salas utilizadas"),value:"**"+used.toLocaleString("pt-BR")+"**",inline:true},
 {name:title("confirmar","Créditos adquiridos"),value:"**"+purchased.toLocaleString("pt-BR")+"**",inline:true}
 ).setFooter({text:"ZYPhor Salas • Conta do usuário"})]};
}
function home(){
 return {embeds:[new EmbedBuilder().setColor(CYAN).setTitle(title("modo","ZYPhor Salas • Configuração")).setDescription("Central de configuração deste servidor.").addFields(
 {name:title("logs","Canais"),value:"Defina onde o bot publica informações de salas, compras e registros.",inline:true},
 {name:title("listar","Equipe"),value:"Gerencie quem pode administrar as configurações deste servidor.",inline:true}
 ).setFooter({text:"ZYPhor Salas • Configuração do servidor"})],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("cfg:channels").setLabel("Canais").setStyle(ButtonStyle.Secondary).setEmoji(em("logs")),new ButtonBuilder().setCustomId("cfg:managers").setLabel("Equipe").setStyle(ButtonStyle.Secondary).setEmoji(em("listar")))
 ]};
}
function owner(){
 const servers=Object.values(db.get().guilds),configured=servers.filter(g=>g.purchaseLogChannelId||g.roomLogChannelId||g.systemLogChannelId).length;
 return {embeds:[new EmbedBuilder().setColor(DARK).setTitle(title("infor","ZYPhor Salas • Owner Panel")).setDescription("**CONTROLE GLOBAL DO PROJETO**\nGerencie os servidores, notificações, loja e créditos.").addFields(
 {name:title("logs","01 • Central de notificações"),value:"Configure separadamente os registros de compras, salas criadas e eventos do sistema.\nServidores com pelo menos um canal configurado: **"+configured+"**",inline:false},
 {name:title("sala","02 • Loja e valores"),value:"Publique a loja em um servidor, escolha o canal, altere o preço por sala e consulte as vendas.",inline:false},
 {name:title("saldo","03 • Créditos"),value:"Conceda créditos manualmente a qualquer usuário.",inline:false}
 ).setFooter({text:"ZYPhor Salas • Acesso exclusivo do proprietário"})],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("own:notify").setLabel("Notificações").setStyle(ButtonStyle.Success).setEmoji(em("logs")),new ButtonBuilder().setCustomId("own:publish").setLabel("Publicar loja").setStyle(ButtonStyle.Primary).setEmoji(em("sala"))),
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("own:price").setLabel("Preço por sala").setStyle(ButtonStyle.Secondary).setEmoji(em("estatstica")),new ButtonBuilder().setCustomId("own:sales").setLabel("Vendas").setStyle(ButtonStyle.Secondary).setEmoji(em("infor")),new ButtonBuilder().setCustomId("own:grant").setLabel("Conceder créditos").setStyle(ButtonStyle.Secondary).setEmoji(em("confirmar")))
 ]};
}
function notifyGuild(guildName,g){
 const channel=id=>id?"<#"+id+">":"*Não configurado*";
 return {embeds:[new EmbedBuilder().setColor(CYAN).setTitle(title("logs","Central de notificações")).setDescription("**Servidor:** "+guildName+"\n\nCada categoria possui seu próprio canal. Selecione abaixo o tipo que deseja configurar ou alterar.").addFields(
 {name:title("confirmar","Compras confirmadas"),value:channel(g.purchaseLogChannelId),inline:false},
 {name:title("sala","Salas criadas"),value:channel(g.roomLogChannelId),inline:false},
 {name:title("infor","Eventos do sistema"),value:channel(g.systemLogChannelId),inline:false}
 ).setFooter({text:"ZYPhor Salas • Configuração global"})]};
}
function buy(priceCents=100){
 return {embeds:[new EmbedBuilder().setColor(CYAN).setTitle(title("sala","ZYPhor Salas • Loja oficial")).setDescription("Adquira créditos para criar suas salas Free Fire.\n\nToque em **Comprar salas** e informe a quantidade desejada.").addFields(
 {name:title("estatstica","Preço por sala"),value:"**"+utils.money(priceCents)+"**",inline:true},
 {name:title("confirmar","Pagamento"),value:"PIX • Liberação automática após confirmação",inline:true},
 {name:title("alerta","Limite por cobrança"),value:utils.money(300000),inline:true}
 ).setFooter({text:"ZYPhor Salas • Compra segura"})],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("buy:open").setLabel("Comprar salas").setStyle(ButtonStyle.Success).setEmoji(em("confirmar"))),
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("buy:settings").setLabel("Configurar minhas salas").setStyle(ButtonStyle.Secondary).setEmoji(em("cadeado")))
 ]};
}
function room(r){
 const mode=r.mode==="gelo_infinito"?"1x1 • Gelo Infinito":"4x4";
 return {embeds:[new EmbedBuilder().setColor(CYAN).setTitle(title("sala","ZYPhor Salas • Sua sala")).setDescription("Painel privado do criador. Somente você pode executar estas ações.").addFields(
 {name:title("modo","Modo"),value:mode,inline:true},
 {name:title("estatstica","Status"),value:r.status==="started"?"Iniciada":"Aguardando início",inline:true},
 {name:title("infor","ID interno da sala"),value:"`"+r.id+"`",inline:false},
 ...(r.roomCode?[{name:title("sala","Código público da sala"),value:"**"+r.roomCode+"**",inline:true}]:[]),
 ...(r.inviteLink?[{name:title("confirmar","Link de convite"),value:r.inviteLink,inline:false}]:[])
 ).setFooter({text:"ZYPhor Salas • Controle privado"})],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("room:id:"+r.id).setLabel("Copiar ID").setStyle(ButtonStyle.Secondary).setEmoji(em("listar")),...(r.roomCode?[new ButtonBuilder().setCustomId("room:code:"+r.id).setLabel("Ver código").setStyle(ButtonStyle.Secondary).setEmoji(em("sala"))]:[]),new ButtonBuilder().setCustomId("room:password:"+r.id).setLabel("Ver senha").setStyle(ButtonStyle.Secondary).setEmoji(em("cadeado")),new ButtonBuilder().setCustomId("room:start:"+r.id).setLabel("Iniciar sala").setStyle(ButtonStyle.Success).setEmoji(em("confirmar"))),
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("room:kick:"+r.id).setLabel("Expulsar jogador").setStyle(ButtonStyle.Danger).setEmoji(em("expulsar")))
 ]};
}
module.exports={home,owner,buy,room,balance,notifyGuild};
