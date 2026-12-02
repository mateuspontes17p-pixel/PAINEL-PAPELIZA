# Continuidade — integração PR #2 + PR #3 e situação do Supabase (01/12/2026)

## Onde está o trabalho
- Branch: `integration/papeliza-v1` (a partir do PR #2 `feature/visual-editor`, com a `main` e o motor Aurora do PR #3).
- **Nada foi para a `main` nem para a Netlify.** Produção continua no deploy `6b0f0e0935fd363c937a8047` (commit `4c23d7b`), que serve de ponto de rollback.

## O que a integração entrega (caminho A da auditoria)
- Sistema único de aparência: `storefront_appearance` + `storefront_appearance_history` (PR #2). Rascunho, publicação com confirmação, histórico e restauração continuam como estavam.
- **Papelaria Aurora** virou o 3º modelo (`aurora`) em `public/template-registry.js` e em `storefront_templates`:
  - não tem loja de origem; publica só em "modo loja" e com o WhatsApp da própria loja (regra no navegador **e** em `publish_appearance`);
  - é desenhado por `public/modelos/aurora/shop.js` em `/loja/?loja=<slug>`;
  - ponto de partida de cada loja (logo, cores, WhatsApp, Instagram, banner) fica em `public/modelos/aurora/store-data.js`, e a configuração publicada só sobrepõe o que foi editado.
- `storefront_settings` e o editor separado do PR #3 (`modelos/aurora/editor.*`, `database/storefront-settings*.sql`) **não** entram, para não haver duas tabelas de aparência.
- `/vitrine/` (Lápis de Cor) e `/london/` continuam clássicas. Elas só redirecionam para `/loja/?loja=<slug>` quando a loja publica o Aurora. Já `/loja/` volta para a página clássica quando não há Aurora publicado. Não há laço: as duas leem a mesma linha.
- Painel:
  - o cartão "Modelos de vitrine → Usar modelo" abre a aba Aparência com o Aurora selecionado, o modo loja ligado e o WhatsApp/Instagram atuais da loja;
  - a prévia ao vivo no iframe funciona no desktop e no celular.

### Mapeamento campo do editor → Aurora
| Campo do editor | Campo no Aurora |
|---|---|
| storeName | nome |
| heroEyebrow | 1º aviso da faixa |
| heroTitle / heroSubtitle | texto do banner (aparece só sem imagem de banner) |
| aboutText | "sobre" do rodapé |
| address | endereço |
| footerTagline | frase do rodapé |
| colors.primary / accent | cores |
| contact.* | WhatsApp, Instagram, mapa |
| images.logoPath / bannerPath | logo e 1º banner |

## Testes executados (todos passando)
| Teste | Resultado |
|---|---|
| `node tests/appearance-registry.cjs` (com casos do Aurora), `auth-multi-store`, `auth-revalidation`, `panel-flow`, `store-context` | PASS |
| `bash tests/pg/run.sh`: migração em PostgreSQL 16 local, isolamento entre lojas, gate do Aurora, histórico, rollback e reaplicação | PASS |
| `python3 tests/e2e/appearance.e2e.py` (painel real no Chrome, Supabase simulado) | **122/122** |
| `PLAYWRIGHT=… node tests/storefront-aurora.e2e.cjs`: Lápis e London no Aurora, desktop 1366 e celular 390, catálogo, carrinho, WhatsApp, redirecionamentos | PASS |

O que o E2E do painel cobre na seção [5b]:
- seleção pelo cartão;
- prévia ao vivo;
- prévia no celular sem rolagem horizontal;
- salvar e publicar com histórico;
- vitrine publicada (desktop e celular) com o pedido indo para o WhatsApp da Lápis;
- London intacta;
- `/loja/` da London voltando à página clássica;
- logo de outra loja ignorada.

## Supabase — situação verificada em 01/12/2026, 22h (horário de Brasília)
**Projeto original `ipqawywfqydgyabcynbh`:**
- DNS sem registro (NXDOMAIN); antes, o Storage respondia 410 "Project removed". Um projeto pausado continuaria aparecendo no painel.
- No painel do Supabase da conta `mateuspontes17p@gmail.com`:
  - a URL do projeto redireciona para a lista de organizações;
  - a organização "mateuspontes17p@gmail.com's Org" (Free) não tem nenhum projeto;
  - a organização "Painel livraria" tem só os 2 projetos do InovaVitrine;
  - o conector do Supabase responde "sem permissão" para esse ID.
- Os logs de auditoria da organização não estão disponíveis no plano Free.
- **Conclusão:** nesta conta, o projeto foi excluído (não está pausado). Pela documentação do Supabase, a exclusão apaga os dados e os backups.
- Resta verificar:
  1. se o projeto pertencia a **outra conta** do Supabase (outro e-mail ou login pelo GitHub);
  2. o **suporte do Supabase** (supabase.com/support), informando o ID `ipqawywfqydgyabcynbh`. Não há garantia de recuperação;
  3. **backups locais**: arquivos `.sql`, `.backup`, `.dump` ou `.csv` no computador (guia em `docs/backup-pgdump-windows.md`). O acesso às pastas Downloads/Documentos foi solicitado e negado nesta sessão; é preciso liberar ou enviar o arquivo.

**O que existe no repositório** (suficiente para reconstruir a estrutura, mas **não** os dados reais):
- `tests/supabase-local/baseline.sql`: esquema real extraído em 16/11/2026;
- `database/catalog.sql`, `london.sql`, `demo-products-20261111.sql`: lojas, categorias e produtos de demonstração;
- `database/storefront-appearance.sql`.

**Impacto atual:** a produção (papelariaplus1) aponta para o projeto removido, então login, catálogo e vitrines online estão indisponíveis lá desde a remoção.

## Próximos passos
1. Decidir a recuperação, na ordem: outra conta → suporte → backup local.
2. Se nada recuperar o original:
   - criar um projeto **Free** novo. O limite de 2 projetos Free é por conta, então a organização sem projetos da conta `mateuspontes17p@gmail.com` provavelmente não tem vaga, já que a conta tem 2 projetos ativos no "Painel livraria". Confirmar no painel; se necessário, pausar algum projeto ou usar outra conta. **Não criar projeto pago sem autorização.**
   - aplicar, nesta ordem: `baseline.sql`, `catalog.sql`, `london.sql`, `demo-products-20261111.sql`, `storefront-appearance.sql`, além do bucket `catalog-images` e das políticas de `baseline-storage.sql`;
   - configurar o Auth (Site URL e redirects da Netlify);
   - cadastrar os administradores em `private.admin_access`.
3. Atualizar `public/supabase-client.js` (URL e chave publishable) e rodar `database/verify-*.sql` no projeto.
4. Merge de `integration/papeliza-v1` na `main` (fecha os PRs #1, #2 e #3), deploy na Netlify e teste em produção. Se houver falha crítica, rollback para `6b0f0e0935fd363c937a8047`.

## Pendências conhecidas
- No Aurora, com imagem de banner, o título e o subtítulo do banner não aparecem (o banner é só imagem, como no modelo original).
- Lojas novas sem página clássica: o link "Abrir vitrine" do catálogo (`store-context.js`) ainda fica oculto. A aba Aparência abre `/loja/?loja=`.
