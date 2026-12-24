# ZYPhor Salas

Bot Discord em Node.js 20+ e Discord.js v14. Persistência em arquivo JSON (data.json).

## Variáveis privadas da hospedagem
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

## Instalação
```sh
npm install
npm start
```

O serviço precisa de armazenamento persistente para data.json e URL HTTPS pública para receber o webhook em /webhooks/a4therpay.

## Comandos
- /config — configura canais do servidor.
- /criar — cria sala; modos: gelo_infinito (1x1) e 4x4.
- /saldo — consulta créditos.
- /painel-owner — painel global do proprietário.
- Prefixo !: !saldo, !s, !criar, !painel owner.

## Integração Nix
As duas opções de sala enviam config_type: zyphorsala. Mapa, rounds, ouro, vida e arma branca precisam estar configurados no modo personalizado do painel Nix. O nome da sala identifica o modo escolhido. Senha e atraso são enviados na criação.

## Estado e validações pendentes
A base possui criação de sala, confirmação por dois usuários, pedido de início, expulsão pelo criador, saldo JSON, cobrança PIX e painel do proprietário para consultar vendas, conceder créditos e alterar o preço. Os arquivos JavaScript foram verificados quanto à sintaxe.

**Ainda não declarar como produção:** faltam testes de ponta a ponta com credenciais reais/sandbox e confirmação do formato exato das respostas/webhooks da Nix e A4therPay. Também faltam o fluxo completo de gerentes, configuração/entrega de cargo VIP e testes de concorrência e recuperação de falhas. O resultado da criação depende dos campos realmente retornados pela API Nix.

Nunca publique tokens no GitHub. Use somente variáveis privadas da hospedagem.