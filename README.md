# ZYPhor Salas

Bot Discord em Node.js 20+ e Discord.js v14. Dados persistidos em data.json.

## Variáveis
- DISCORD_TOKEN
- DISCORD_CLIENT_ID
- OWNER_ID
- NIX_API_BASE_URL
- NIX_API_TOKEN
- A4THERPAY_API_KEY
- A4THERPAY_WEBHOOK_SECRET
- A4THERPAY_API_BASE_URL (opcional; padrão https://a4ther.com/api/v1)
- PORT (padrão 3000)
- DATA_FILE (opcional)

## Inicialização
npm install
npm start

Webhook A4therPay: https://SEU-DOMINIO/webhooks/a4therpay

## Comandos
/config — configura canais
/criar — inicia criação de sala
/saldo — consulta créditos
/painel-owner — painel do proprietário

## Estado
Esta reconstrução inicial NÃO é produção. As ações Owner Panel para conceder créditos, alterar preço e configurar cargo VIP ainda não estão implementadas. GO/GG/G não acionam início remoto e expulsão não está implementada. Integrações Nix e A4therPay exigem teste com credenciais reais de teste. Garanta armazenamento persistente de data.json.

Nunca publique tokens no GitHub; use variáveis privadas da hospedagem.
