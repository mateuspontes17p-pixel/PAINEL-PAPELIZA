# Papeliza AI

Painel autenticado e vitrine demonstrativa da Lápis de Cor. Publicação pelo GitHub no mesmo projeto Netlify; diretório `public/`.

## Catálogo online

- Produtos e categorias são salvos no Supabase. Salvar um produto visível o publica; ocultar ou excluir o retira da consulta pública. Exclusão é reversível: marque Mostrar excluídos e use Restaurar.
- Fotos JPEG, PNG e WebP de até 1 MB são enviadas ao bucket `catalog-images`, em uma pasta exclusiva por loja. Fotos são públicas por URL; não enviar documentos ou imagens privadas. Substituir uma foto cria outro arquivo, sem apagar o antigo automaticamente.
- Categorias em uso não podem ser excluídas. Renomear uma categoria atualiza os produtos vinculados na mesma operação do banco.
- Alterações simultâneas no mesmo produto são detectadas por `updated_at`. Use Atualizar catálogo antes de refazer uma edição desatualizada.
- A vitrine consulta os dados ao abrir ou recarregar. Uma página já aberta precisa ser atualizada para mostrar alterações.
- Os seis produtos iniciais, fotos e preços continuam sendo exemplos. O pedido é uma mensagem no WhatsApp, sem checkout ou reserva de estoque.
- O catálogo do antigo protótipo permanece no navegador. Quando existir, Exportar cópia anterior permite guardá-lo sem sobrescrever o catálogo online.

## Banco e verificação

`database/catalog.sql` registra a instalação já aplicada. Não executar novamente sobre o banco instalado. Contém tabelas, políticas de acesso, bucket e exemplos iniciais.

`database/verify-access.sql` testa isolamento entre lojas, acesso público, alterações autorizadas, integridade das categorias, preço e conflito de edições. Todos os registros de teste são revertidos na mesma transação.

As únicas credenciais presentes no cliente são a URL e a chave publicável. Senhas de e-mail, chaves secretas e credenciais administrativas não devem entrar no repositório. SMTP permanece configurado apenas no servidor Supabase.

## London e seleção de lojas

O painel aceita `?loja=london-papelaria` e `?loja=lapis-de-cor`. A conta precisa estar autorizada à loja no servidor; mudar o endereço não concede acesso. Contas com mais de uma loja usam o seletor Loja em administração. Trocar de loja recarrega a página; a seleção fica bloqueada durante o salvamento.

London tem catálogo e pasta de fotos próprios. A vitrine conectada está em `/london/`, preservando os arquivos visuais da demonstração original. O projeto Netlify independente `londonpapelaria.netlify.app` não foi substituído: continua sendo a apresentação anterior, sem sincronização com este painel.

Os seis produtos de London foram importados de seu `catalogo.js` anterior, como exemplos, sem copiar produtos cadastrados na Lápis de Cor. Campanha, kit escolar e contador continuam conteúdo da demonstração original e não são administrados pelo cadastro de produtos.

`database/london.sql` registra a importação idempotente da loja e exemplos. A autorização administrativa é cadastrada separadamente no servidor, sem publicar endereços de administradores no código. `database/verify-london-isolation.sql` testa o isolamento da London com uma conta temporária, revertida na mesma transação.

## Vitrines no modelo Papelaria Aurora

As vitrines usam o mesmo motor visual (`public/modelos/aurora/shop.js` + `style.css` + `loja.css`), com dados de cada loja:

| Loja | Endereço público | Versão anterior preservada |
|---|---|---|
| Lápis de Cor | `/vitrine/` | `/vitrine/classico.html` |
| London | `/london/` | `/london/classico.html` |
| Outras lojas cadastradas | `/loja/?loja=<slug>` | — |

- Produtos, preços, fotos e categorias continuam vindo do Supabase (`catalog_products`, `catalog_categories`), só itens visíveis e não excluídos.
- Aparência (logo, cores, faixa de avisos, barra de categorias, banners, rodapé, redes e WhatsApp) fica em `storefront_settings`, por loja, com rascunho e versão publicada. Visitantes leem apenas a versão publicada.
- Sem configuração publicada, cada loja usa o próprio padrão (logo, cores, WhatsApp e redes atuais, definidos em `store-data.js`). Lojas novas partem da demonstração Aurora, sem WhatsApp até a loja informar o seu.
- Editar: painel → **Adicionar vitrine** → **Papelaria Aurora** → **Usar modelo**. O editor abre para a loja selecionada em "Loja em administração". Imagens enviadas vão para `catalog-images/<store_id>/vitrine/`, compactadas em WebP.
- O gerador externo da Fábrica de Vitrines (`modelos/aurora/index.html`) continua disponível como demonstração.

### Banco (pendente de aplicação)

`database/storefront-settings.sql` cria `storefront_settings` com RLS por `authorized_store_ids()`. Aplicar uma única vez, com autorização. Enquanto não for aplicado, as vitrines seguem com o padrão de cada loja e o editor avisa que não pode salvar. Reversão: `database/storefront-settings-rollback.sql`. Verificação de isolamento (revertida na mesma transação): `database/verify-storefront-settings.sql`.

### Teste ponta a ponta

`tests/storefront-aurora.e2e.cjs` sobe `public/` localmente, simula o Supabase com regras de acesso por loja e confere Lápis de Cor e London no desktop (1366 px) e no celular (390 px): catálogo próprio, categorias, banner entre linhas, cabeçalho, carrinho com miniaturas e WhatsApp de cada loja; edição isolada entre lojas; funcionamento sem a tabela instalada.

```
PLAYWRIGHT=/caminho/para/playwright SHOTS=/tmp/capturas node tests/storefront-aurora.e2e.cjs
```
