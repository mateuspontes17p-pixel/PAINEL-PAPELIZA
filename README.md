# Fábrica de Vitrines
Gerador e vitrine pública de papelaria. Para editar em um ambiente Cloud com Node.js 22 ou superior, abra o repositório e rode `npm start`. A aplicação atende na porta 3000 (configurável com PORT). O projeto usa módulos nativos e dispensa instalação de dependências.

A interface está em public/. A API está em worker.js e a importação de dados públicos em import-links.js. Execute npm run build para gerar dist/. No desenvolvimento, server.mjs salva as vitrines em .data/ (ou DATA_DIR). Use volume persistente para conservar esses dados entre reinícios. A publicação Sites usa o binding BUCKET. O repositório armazena o código e os recursos visuais; as vitrines dos clientes ficam no armazenamento da aplicação.

A importação consulta metadados públicos dos links informados. Disponibilidade de endereço e nome depende da página. O telefone de WhatsApp é importado quando identificado por um link de WhatsApp.

## Editar a V2 no Cloud

Abra esta pasta com Node.js 22+, execute `npm ci` e depois `npm run dev`. Abra a porta 3000 na rota /v2. O quiz editável fica em v2/Quiz.tsx e as classes de estilo em v2/styles.css. Depois de editar o quiz, execute `npm run build:quiz` e reinicie o servidor. As duas vitrines usam public/app.js, public/style.css e as fotos em public/media. O link de ativação comercial fica em public/app.js.
