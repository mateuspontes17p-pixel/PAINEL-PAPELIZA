# Auditoria de publicação — PAINEL-PAPELIZA (01/12/2026)

Somente leitura em produção. Nenhum merge, deploy, migração ou alteração de dados.

## Branches e PRs

| Branch | PR | Situação | Conteúdo |
|---|---|---|---|
| `main` | — | Publicada automaticamente em `papelariaplus1.netlify.app` (deploy de produção do commit `4c23d7b`) | Painel autenticado, catálogo Supabase por loja, London e Lápis de Cor, multi-loja, recuperação de senha, 18 produtos demo, fotos de categoria, card do modelo Aurora (gerador externo) |
| `feature/templates-editor` | #1 (rascunho) | 2 commits; 1 atrás da `main`; também contidos no #2 | Especificação e registro de templates |
| `feature/visual-editor` | #2 (rascunho) | 17 commits; 1 atrás da `main`; **conflita** com `main` e com #3 (`index.html`, `painel.css`, `vitrine/index.html`, `london/index.html`) | Aba Aparência (templates London/Lápis), `storefront_appearance` + histórico + funções, revalidação de login ao voltar à aba, testes locais e no projeto PAINEL 2, runbook, guia de backup |
| `feature/vitrines-aurora` | #3 (rascunho) | 2 commits + este relatório; em dia com a `main` | Vitrines no modelo Aurora com catálogo por loja, editor por loja, `storefront_settings`, teste ponta a ponta |

Não há alterações locais fora dessas branches.

## Supabase (verificado em 01/12/2026)

| Projeto | DNS | Storage `/storage/v1/version` | Conclusão |
|---|---|---|---|
| `ipqawywfqydgyabcynbh` (produção Papeliza) | NXDOMAIN no DNS autoritativo da Supabase | **HTTP 410 "Project removed."** | **Projeto removido** (não é rede nem permissão; pausado responderia 540) |
| `yqsrieflslnsqxqsinkt` (PAINEL 2, testes do #2) | NXDOMAIN | **"Project removed."** | Removido |
| `ntrnuuoyhgbeqvznvtln` (controle, outro produto) | resolve | responde | Rede e DNS funcionando |

Efeito: login do painel e catálogo das vitrines publicadas estão fora do ar. Publicar código não resolve; é preciso um projeto Supabase novo e os dados (backup ou recadastro).

## Testes executados

- `feature/vitrines-aurora`: `auth-multi-store`, `panel-flow`, `store-context` e `storefront-aurora.e2e` (Chrome, desktop 1366 e celular 390, banco simulado) — PASS.
- `feature/visual-editor`: `appearance-registry`, `auth-multi-store`, `auth-revalidation`, `panel-flow`, `store-context` — PASS. Testes contra banco real/PAINEL 2 não podem rodar (projeto removido).

## Decisão pendente

Os PRs #2 e #3 criam dois sistemas de aparência diferentes (`storefront_appearance` × `storefront_settings`) e editam os mesmos arquivos. Antes de publicar, escolher um caminho (ver relatório na conversa / PR #3).
