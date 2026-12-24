"use strict";
const {EmbedBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require("discord.js");
const c=require("./config"),db=require("./storage"),utils=require("./utils");
const CYAN=0x13c8d4,DARK=0x20252b,WHITE=0xf2f4f5;
const em=n=>c.emojis[n]?{id:c.emojis[n]}:undefined;
const tag=n=>c.emojis[n]?"<:"+n+":"+c.emojis[n]+">":"";
const title=(n,t)=>[tag(n),t].filter(Boolean).join("  ");
const line="━━━━━━━━━━━━━━━━━━━━";
function panel(t,d,footer,color=CYAN){
 return new EmbedBuilder().setColor(color).setTitle(t).setDescription(d).setFooter({text:footer||"ZYPhor Salas • Sistema de salas"});
}
function balance(u){
 const credits=Number(u.credits)||0,used=Number(u.used)||0,purchased=Number(u.purchased)||0;
 return {embeds:[panel(title("saldo","Minha conta"),"Veja seus créditos e acompanhe a utilização da sua conta.\n"+line+"\n"+title("confirmar","**"+credits.toLocaleString("pt-BR")+" créditos disponíveis**"),"ZYPhor Salas • Carteira do usuário")
 .addFields(
 {name:title("estatstica","Salas utilizadas"),value:"**"+used.toLocaleString("pt-BR")+"**",inline:true},
 {name:title("confirmar","Créditos adquiridos"),value:"**"+purchased.toLocaleString("pt-BR")+"**",inline:true}
 )]};
}
function home(){
 return {embeds:[panel(title("modo","Configuração do servidor"),"Central de ajustes do ZYPhor neste servidor.\nEscolha abaixo a área que deseja administrar.").addFields(
 {name:title("logs","CANAIS E NOTIFICAÇÕES"),value:"Configure os destinos das mensagens de compras, salas e eventos.",inline:false},
 {name:title("listar","EQUIPE AUTORIZADA"),value:"Gerencie quem pode cuidar das configurações do servidor.",inline:false}
 ).setFooter({text:"ZYPhor Salas • Administração do servidor"})],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("cfg:channels").setLabel("Canais").setStyle(ButtonStyle.Secondary).setEmoji(em("logs")),new ButtonBuilder().setCustomId("cfg:managers").setLabel("Equipe").setStyle(ButtonStyle.Secondary).setEmoji(em("listar")))
 ]};
}
function owner(){
 const servers=Object.values(db.get().guilds),configured=servers.filter(g=>g.purchaseLogChannelId||g.roomLogChannelId||g.systemLogChannelId).length;
 return {embeds:[panel(title("infor","Owner Panel"),"**CENTRAL DE CONTROLE GLOBAL**\nGerencie as principais áreas do projeto em um só lugar.\n"+line,DARK,"ZYPhor Salas • Acesso exclusivo do proprietário").addFields(
 {name:title("logs","01  |  NOTIFICAÇÕES"),value:"Configure os canais de compras, salas criadas e eventos.\nServidores com notificações configuradas: **"+configured+"**",inline:false},
 {name:title("sala","02  |  LOJA E VALORES"),value:"Publique a loja, escolha o servidor e o canal, ajuste preços e acompanhe as vendas.",inline:false},
 {name:title("saldo","03  |  CRÉDITOS"),value:"Adicione créditos diretamente à conta de um usuário.",inline:false}
 )],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("own:notify").setLabel("Notificações").setStyle(ButtonStyle.Success).setEmoji(em("logs")),new ButtonBuilder().setCustomId("own:publish").setLabel("Publicar loja").setStyle(ButtonStyle.Primary).setEmoji(em("sala"))),
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("own:price").setLabel("Preço por sala").setStyle(ButtonStyle.Secondary).setEmoji(em("estatstica")),new ButtonBuilder().setCustomId("own:sales").setLabel("Vendas").setStyle(ButtonStyle.Secondary).setEmoji(em("infor")),new ButtonBuilder().setCustomId("own:grant").setLabel("Conceder créditos").setStyle(ButtonStyle.Secondary).setEmoji(em("confirmar")))
 ]};
}
function notifyGuild(guildName,g){
 const channel=id=>id?"<#"+id+">":"*Ainda não configurado*";
 return {embeds:[panel(title("logs","Central de notificações"),"**Servidor:** "+guildName+"\n"+line+"\nEscolha uma categoria no menu para definir ou alterar o canal de destino.").addFields(
 {name:title("confirmar","COMPRAS CONFIRMADAS"),value:channel(g.purchaseLogChannelId),inline:true},
 {name:title("sala","SALAS CRIADAS"),value:channel(g.roomLogChannelId),inline:true},
 {name:title("infor","EVENTOS DO SISTEMA"),value:channel(g.systemLogChannelId),inline:true}
 ).setFooter({text:"ZYPhor Salas • Configuração global"})]};
}
function buy(priceCents=100){
 return {embeds:[panel(title("sala","Loja oficial"),"Adquira créditos para criar suas salas de Free Fire.\n"+line+"\n**Como comprar**\n1. Toque em **Comprar salas**.\n2. Informe a quantidade desejada.\n3. Pague com PIX e aguarde a confirmação automática.").addFields(
 {name:title("estatstica","PREÇO POR SALA"),value:"**"+utils.money(priceCents)+"**",inline:true},
 {name:title("confirmar","PAGAMENTO"),value:"PIX • Automático",inline:true},
 {name:title("alerta","LIMITE POR COBRANÇA"),value:utils.money(300000),inline:true}
 ).setFooter({text:"ZYPhor Salas • Loja oficial"})],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("buy:open").setLabel("Comprar salas").setStyle(ButtonStyle.Success).setEmoji(em("confirmar"))),
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("buy:settings").setLabel("Minhas configurações").setStyle(ButtonStyle.Secondary).setEmoji(em("cadeado")))
 ]};
}
function room(r){
 const mode=r.mode==="gelo_infinito"?"1x1 • Gelo Infinito":"4x4";
 return {embeds:[panel(title("sala","Painel da sua sala"),"Sala criada com sucesso! Aqui estão os dados e controles disponíveis para o criador.\n"+line,"ZYPhor Salas • Painel privado").addFields(
 {name:title("modo","MODO DE JOGO"),value:"**"+mode+"**",inline:true},
 {name:title("estatstica","STATUS"),value:r.status==="started"?"**Iniciada**":"**Aguardando início**",inline:true},
 {name:title("infor","ID INTERNO"),value:"`"+r.id+"`",inline:false},
 ...(r.roomCode?[{name:title("sala","CÓDIGO DA SALA"),value:"**"+r.roomCode+"**",inline:true}]:[]),
 ...(r.inviteLink?[{name:title("confirmar","LINK DE CONVITE"),value:r.inviteLink,inline:false}]:[])
 )],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("room:id:"+r.id).setLabel("Copiar ID").setStyle(ButtonStyle.Secondary).setEmoji(em("listar")),...(r.roomCode?[new ButtonBuilder().setCustomId("room:code:"+r.id).setLabel("Ver código").setStyle(ButtonStyle.Secondary).setEmoji(em("sala"))]:[]),new ButtonBuilder().setCustomId("room:password:"+r.id).setLabel("Ver senha").setStyle(ButtonStyle.Secondary).setEmoji(em("cadeado")),new ButtonBuilder().setCustomId("room:start:"+r.id).setLabel("Iniciar sala").setStyle(ButtonStyle.Success).setEmoji(em("confirmar"))),
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("room:kick:"+r.id).setLabel("Expulsar jogador").setStyle(ButtonStyle.Danger).setEmoji(em("expulsar")))
 ]};
}
module.exports={home,owner,buy,room,balance,notifyGuild};
