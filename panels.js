"use strict";
const {EmbedBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle,StringSelectMenuBuilder}=require("discord.js");
const c=require("./config"),db=require("./storage"),utils=require("./utils");
const CYAN=0x13c8d4,DARK=0x20252b;
const em=n=>c.emojis[n]?{id:c.emojis[n]}:undefined;
function balance(u){
 const credits=Number(u.credits)||0,used=Number(u.used)||0,purchased=Number(u.purchased)||0;
 return {embeds:[new EmbedBuilder().setColor(CYAN).setTitle("ZYPhor Salas  •  Minha conta").setDescription("Seu resumo de créditos e utilização.").addFields(
 {name:"Créditos disponíveis",value:"**"+credits.toLocaleString("pt-BR")+"**",inline:true},
 {name:"Salas utilizadas",value:"**"+used.toLocaleString("pt-BR")+"**",inline:true},
 {name:"Créditos adquiridos",value:"**"+purchased.toLocaleString("pt-BR")+"**",inline:true}
 ).setFooter({text:"ZYPhor Salas • Conta do usuário"})]};
}
function home(){
 return {embeds:[new EmbedBuilder().setColor(CYAN).setTitle("ZYPhor Salas  /  Configuração").setDescription("Central de configuração deste servidor.").addFields(
 {name:"Canais",value:"Configure os canais de salas, compras e registros.",inline:true},
 {name:"Equipe",value:"Gerencie quem pode administrar as configurações.",inline:true}
 ).setFooter({text:"ZYPhor Salas • Configuração do servidor"})],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("cfg:channels").setLabel("Canais").setStyle(ButtonStyle.Secondary).setEmoji(em("logs")),new ButtonBuilder().setCustomId("cfg:managers").setLabel("Equipe").setStyle(ButtonStyle.Secondary).setEmoji(em("listar")))
 ]};
}
function owner(){
 const servers=Object.values(db.get().guilds),configured=servers.filter(g=>g.purchaseLogChannelId||g.roomLogChannelId||g.systemLogChannelId).length;
 return {embeds:[new EmbedBuilder().setColor(DARK).setTitle("ZYPhor Salas  /  Owner Panel").setDescription("**CONTROLE GLOBAL**\nGerencie notificações, loja, valores e créditos em um só lugar.").addFields(
 {name:"01  •  Notificações",value:"Defina separadamente os canais de **compras**, **salas criadas** e **eventos do sistema** para cada servidor.\nServidores com canais configurados: **"+configured+"**",inline:false},
 {name:"02  •  Loja e valores",value:"Escolha o servidor e canal da loja. Altere o preço por sala e consulte as vendas.",inline:false},
 {name:"03  •  Créditos",value:"Conceda créditos manualmente a um usuário.",inline:false}
 ).setFooter({text:"ZYPhor Salas • Acesso exclusivo do proprietário"})],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("own:notify").setLabel("Canais de notificações").setStyle(ButtonStyle.Success).setEmoji(em("logs")),new ButtonBuilder().setCustomId("own:publish").setLabel("Publicar loja").setStyle(ButtonStyle.Primary)),
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("own:price").setLabel("Preço por sala").setStyle(ButtonStyle.Secondary),new ButtonBuilder().setCustomId("own:sales").setLabel("Relatório de vendas").setStyle(ButtonStyle.Secondary),new ButtonBuilder().setCustomId("own:grant").setLabel("Conceder créditos").setStyle(ButtonStyle.Secondary))
 ]};
}
function buy(priceCents=100){
 const candidates=[1,5,10,15,20,30,50,100,150,200,300,500,750,1000,1500,2000,2500,3000,5000,7500,10000];
 let quantities=candidates.filter(n=>n*priceCents>=100&&n*priceCents<=300000);
 if(!quantities.length)quantities=[Math.ceil(100/Math.max(1,priceCents))];
 return {embeds:[new EmbedBuilder().setColor(CYAN).setTitle("ZYPhor Salas  /  Loja").setDescription("Selecione um pacote para comprar créditos de criação de salas.").addFields(
 {name:"Preço unitário",value:utils.money(priceCents),inline:true},
 {name:"Entrega",value:"Automática após confirmação do PIX",inline:true}
 ).setFooter({text:"ZYPhor Salas • Pagamento PIX"})],components:[
 new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("buy:qty").setPlaceholder("Escolha a quantidade de salas").addOptions(quantities.slice(0,25).map(n=>({label:n+" sala(s) • "+utils.money(n*priceCents),value:String(n)})))),
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("buy:settings").setLabel("Configurar minhas salas").setStyle(ButtonStyle.Secondary))
 ]};
}
function room(r){
 const mode=r.mode==="gelo_infinito"?"1x1 • Gelo Infinito":"4x4";
 return {embeds:[new EmbedBuilder().setColor(CYAN).setTitle("ZYPhor Salas  /  Sua sala").setDescription("Painel privado do criador. Somente você pode executar estas ações.").addFields(
 {name:"Modo",value:mode,inline:true},
 {name:"Status",value:r.status==="started"?"Iniciada":"Aguardando início",inline:true},
 {name:"Identificador",value:"||"+r.id+"||",inline:false}
 ).setFooter({text:"ZYPhor Salas • Controle privado"})],components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("room:id:"+r.id).setLabel("Copiar ID").setStyle(ButtonStyle.Secondary),new ButtonBuilder().setCustomId("room:password:"+r.id).setLabel("Ver senha").setStyle(ButtonStyle.Secondary),new ButtonBuilder().setCustomId("room:start:"+r.id).setLabel("Iniciar sala").setStyle(ButtonStyle.Success)),
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("room:kick:"+r.id).setLabel("Expulsar jogador").setStyle(ButtonStyle.Danger).setEmoji(em("expulsar")))
 ]};
}
module.exports={home,owner,buy,room,balance};
