# Zynt.OS

Os agentes de IA da sua empresa, trabalhando no seu computador. A memória da empresa fica numa pasta sua, e nada sai sem o seu OK.

Zynt.OS é o app de desktop da [Zyntos](https://zyntos.com), **baseado no [Craft Agents](https://github.com/lukilabs/craft-agents-oss)** (Apache 2.0). Não é um produto da Craft Docs Ltd. nem tem o endosso dela.

## O que vem nele
- **Zynts**: agentes com nome e função (vendas, financeiro, compras, setores como agro e saúde, rotinas como ata e proposta), no padrão aberto `AGENTS.md` + `SKILL.md`. Rodam no Zynt.OS e em qualquer ferramenta que leia esses arquivos.
- **Diagnóstico AI-Ready** na primeira conversa: entende a empresa e monta a memória dela.
- **Memória da empresa em texto simples**, em `Documentos\Zynt.OS\<empresa>\memoria`. É do cliente: se ele sair, leva tudo.
- **Você escolhe de onde vem a IA**: login do OpenRouter num clique, chave de API própria (Anthropic, OpenAI, Google e outros) ou modelo local. O Zynt.OS **não** usa login de assinatura de chat (Claude Pro/Max, ChatGPT, Copilot).
- **Nada sai sem o OK de uma pessoa**: mandar, publicar, pagar e apagar sempre pedem aprovação.
- Português do Brasil (padrão) e espanhol.

## Rodar a partir do código
Precisa de [Bun](https://bun.sh) 1.3.9 e Node 22 ou mais novo.

```bash
bun install
bun run electron:start
```

## Gerar o instalador
```bash
powershell -ExecutionPolicy Bypass -File apps/electron/scripts/build-win.ps1   # Windows (.exe)
bun run electron:dist:linux   # Linux (AppImage e .deb)
```
A assinatura de código do Windows é configurável e fica desligada por padrão. Veja [docs/zyntos/assinatura-windows.md](docs/zyntos/assinatura-windows.md).

## O que é da Zyntos neste repositório
- `scripts/zyntos/`: importar os Zynts, gerar ícones e tema, textos do app
- `packages/shared/src/zyntos/`: pasta da empresa (memória, Zynts, Diagnóstico)
- `apps/electron/resources/zynts/` e `resources/zyntos-skills/`: a biblioteca **aberta** de Zynts e o Diagnóstico. As skills de membro não ficam neste repositório.
- `servidor-creditos/`: o servidor dos créditos grátis (desligado por padrão)
- Arquivos do Craft alterados pela Zyntos levam um comentário `Zynt.OS:` no ponto da mudança.

## Licença
Apache 2.0, a mesma do Craft Agents. Veja [LICENSE](LICENSE) e [NOTICE](NOTICE).
"Craft" e "Craft Agents" são marcas da Craft Docs Ltd. (veja [TRADEMARK.md](TRADEMARK.md)). "Zyntos", "Zynt.OS" e os nomes dos Zynts são da Zyntos.
