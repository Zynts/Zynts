# Servidor dos créditos grátis do Zynt.OS

Guarda a chave da Zyntos (ela nunca vai para o app) e controla quanto cada pessoa pode gastar. Nasce **desligado**: com `CREDITOS_LIGADOS=false`, o app nem mostra a opção.

## Como funciona
1. No app, a pessoa põe o e-mail e recebe um código de 6 números (`/v1/cadastro`).
2. Com o código certo (`/v1/confirmar`), ganha um token pessoal e o saldo (padrão US$ 2).
3. O app conversa com `/v1/chat/completions` no formato da OpenAI. O servidor repassa ao OpenRouter com a chave da Zyntos e desconta o custo real que vem na resposta.

## Travas
- Teto por pessoa (`TETO_POR_PESSOA_USD`, padrão 2).
- Ativações novas por mês (`ATIVACOES_POR_MES`, padrão 50).
- Só os modelos da lista (`MODELOS_LIBERADOS`).
- Limite de gasto da própria chave, configurado no OpenRouter (a terceira trava, fora do servidor).
- No máximo 10 pedidos de código por hora por endereço e 5 tentativas por código.

Testado neste PC em 2026-11-30, ligado e desligado: cadastro, código, token, resposta em tempo real, desconto do custo real (US$ 0,0015 numa chamada), bloqueio de modelo fora da lista e de token falso.

## Hospedar na Hostinger (plano Business que a Zyntos já tem)
Ligar é decisão da Zyntos, depois de medir o custo real. Os passos:
1. hPanel → Sites → **Node.js** → criar app em `creditos.zyntos.com`, Node 20 ou mais novo, arquivo de entrada `servidor.mjs`.
2. Enviar a pasta `servidor-creditos/` (sem `node_modules`, sem `dados/`).
3. Em variáveis de ambiente, preencher as de `.env.example`. A chave (`UPSTREAM_API_KEY`) é uma chave da Zyntos no OpenRouter **com limite de gasto** definido lá.
4. Instalar as dependências (`npm install`) e iniciar.
5. Conferir `https://creditos.zyntos.com/v1/status`. Enquanto `CREDITOS_LIGADOS=false`, ele responde `"ligado": false`.
6. Para ligar: `CREDITOS_LIGADOS=true` e reiniciar o app. O Zynt.OS passa a mostrar "Créditos da Zyntos" no primeiro uso.

**Se a Hostinger segurar a resposta até o fim** (o texto chega de uma vez, sem aparecer aos poucos), o plano B é o Cloudflare Workers no plano grátis. Pede uma conta nova no Cloudflare.

## Cadastros (leads)
`GET /admin/leads.csv` com `Authorization: Bearer <ADMIN_TOKEN>` devolve e-mail, data e gasto. O texto de privacidade mostrado no app precisa de revisão jurídica (LGPD) antes de ligar.
