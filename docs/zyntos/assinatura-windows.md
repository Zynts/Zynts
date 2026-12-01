# Assinatura de código do Windows

Sem assinatura, o Windows mostra "O Windows protegeu o computador" ao abrir o instalador. A pessoa precisa clicar em "Mais informações" e depois em "Executar assim mesmo". Pior: no Windows 11 com o **Controle Inteligente de Aplicativos** ligado, o instalador sem assinatura pode ser bloqueado sem opção de liberar (visto em 2026-12-01). O alfa sai sem assinatura só para pessoas próximas.

A assinatura é escolhida no build pela variável `ZYNTOS_ASSINATURA`. Nenhum arquivo do app muda quando o fornecedor muda.

| Modo | Quando usar | O que precisa |
|---|---|---|
| `nenhuma` (padrão) | alfa, testes | nada |
| `signpath` | código aberto e público no GitHub, assinatura grátis do SignPath Foundation | repositório público, build no GitHub Actions, projeto aprovado no SignPath |
| `pfx` | certificado da Zyntos em arquivo | `ZYNTOS_CERT_ARQUIVO` (.pfx) e `ZYNTOS_CERT_SENHA` |
| `loja` | certificado em token ou na nuvem (Certum SimplySign, Sectigo), instalado no Windows | `ZYNTOS_CERT_SHA1` (impressão digital) |

Opcionais: `ZYNTOS_SIGNTOOL` (caminho do signtool.exe, se não estiver no PATH) e `ZYNTOS_TIMESTAMP_URL`.

O código está em `apps/electron/scripts/assinar-windows.cjs`, ligado em `apps/electron/electron-builder.yml` (`win.signtoolOptions.sign`).

## SignPath Foundation (escolha da Zyntos, 2026-11-30)
Grátis para projeto de código aberto. Condições levantadas em 2026-11-30 (confirmar em signpath.org antes de pedir):
- licença aprovada pela OSI (Apache 2.0 serve) e nenhum componente fechado;
- repositório público no GitHub com build automático (o binário sai do código publicado);
- todos do time com verificação em duas etapas no GitHub e no SignPath;
- o instalador sai assinado por **"SignPath Foundation"**, não pela Zyntos;
- frase obrigatória na página do projeto: "Free code signing provided by SignPath.io, certificate by SignPath Foundation".

Passos (cada um depende de decisão da Zyntos):
1. Tornar o repositório público no GitHub (ver `publicar-codigo-aberto.md`).
2. Pedir a entrada no programa em signpath.org.
3. Criar o workflow do GitHub Actions que gera o instalador e manda para o SignPath assinar (`ZYNTOS_ASSINATURA=signpath` no build).

## Trocar para um certificado da Zyntos depois
Comprar o certificado OV (Certum a partir de € 209/ano ou Sectigo por revenda, ≈ US$ 219 a 226/ano, preços de 2026-11-30) e trocar a variável para `pfx` ou `loja`. O app e o instalador não mudam.

O Azure Artifact Signing não serve: em 2026-11-30 a Microsoft só validava empresas dos EUA, Canadá, União Europeia, Reino Unido, Austrália, Nova Zelândia, Japão, Coreia do Sul, Singapura, Suíça, Noruega e Israel.
