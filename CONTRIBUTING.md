# Contribuindo com o Zynt.OS

O Zynt.OS é mantido pela Zyntos. Sugestões e correções são bem-vindas por issue ou pull request.

- Rode `bun run typecheck:all` e `bun test` antes de mandar.
- Textos da interface: chaves em `packages/shared/src/i18n/locales/` (pt-BR e es; `en.json` é o texto-fonte). Os textos próprios do Zynt.OS ficam em `scripts/zyntos/textos-zyntos.json` e entram com `python scripts/zyntos/aplicar-textos.py`.
- Ao mudar um arquivo que veio do Craft Agents, deixe um comentário `Zynt.OS:` explicando a mudança.
- Melhorias que servem a qualquer usuário do Craft Agents podem ir direto para o projeto original: https://github.com/lukilabs/craft-agents-oss
