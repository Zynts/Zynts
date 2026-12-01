# Antes de tornar o código público

Checklist para tornar o repositório público.

## Já está pronto
- Licença Apache 2.0 (`LICENSE`) e `NOTICE` com o aviso original do Craft Agents e o da Zyntos.
- README dizendo "baseado no Craft Agents", sem o nome Craft como produto e sem os logos do Craft.
- Sem segredos no código (varredura de 2026-11-30: nenhuma chave, token ou certificado). As chaves de OAuth de Google, Slack e Microsoft entram só no build, por variável de ambiente, e não estão no repositório.
- Só a biblioteca **aberta** de Zynts entra (`scripts/zyntos/importar-zynts.py` deixa as skills de membro de fora).
- Servidor de créditos: a chave da Zyntos fica em variável de ambiente no servidor, nunca no código.

## Fazer antes de publicar
1. **Publicar com histórico novo.** O histórico local tem documentos internos (plano técnico com custos e decisões). Publique a partir de um commit único, sem a pasta `docs/interno/`.
2. Rodar de novo a varredura de segredos.
3. Rodar `python scripts/zyntos/importar-zynts.py` com a biblioteca final e conferir que nenhuma skill de membro entrou.
4. Conferir com o advogado o texto de privacidade do cadastro dos créditos (LGPD).
5. Decidir o nome do repositório (sugestão: `zyntos/zynt-os`).
