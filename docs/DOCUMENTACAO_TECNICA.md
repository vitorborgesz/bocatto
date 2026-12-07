Bocatto - documentação técnica
==============================

Aqui está explicado tudo o que tem no projeto: o que foi usado, como as partes conversam e como cada coisa funciona por dentro.

O passo a passo para instalar o banco está no outro arquivo desta pasta, o CONFIGURACAO_BANCO.md.


O que é o projeto
-----------------

O Bocatto é um site de delivery para um restaurante só. A pessoa entra no site, escolhe os lanches, monta o carrinho, escolhe o endereço e faz o pedido. Depois acompanha o pedido etapa por etapa.

O projeto tem três partes:

- o site (front-end), na pasta front-bocatto
- a API (back-end), na pasta api-bocatto
- o banco de dados PostgreSQL, com os scripts na pasta db-bocatto/sql

Existem dois tipos de conta:

- cliente: cria a conta pelo site e faz pedidos
- admin: faz tudo o que o cliente faz e ainda gerencia o cardápio e os pedidos de todo mundo

Os dois usam as mesmas páginas. O admin só vê alguns botões a mais no cardápio e tem acesso a uma página só dele, a /admin.

Tamanho do projeto: 22 rotas na API, 6 tabelas, 9 migrations, 2 seeders, 9 páginas no site e cerca de 5.400 linhas de código, tudo em JavaScript.


Tecnologias
-----------

No site:

- Next.js 16: o framework do site. Cada pasta dentro de src/app vira uma página.
- React 19: as telas são feitas em componentes.
- Tailwind CSS 4: o visual é feito com classes prontas. As cores da marca ficam no globals.css.
- axios: faz as chamadas para a API e manda o token de login junto.
- next/font: carrega as fontes Bricolage Grotesque (títulos) e Inter (texto).
- ESLint: confere se o código segue o padrão.

Na API:

- Node.js 20: roda a API.
- Express 5: cria o servidor e as rotas.
- Sequelize 6: ORM, ou seja, deixa usar o banco com objetos JavaScript em vez de escrever SQL toda hora.
- sequelize-cli: roda as migrations e os seeders.
- pg: o driver do PostgreSQL que o Sequelize usa.
- Zod: valida os dados que chegam nas requisições e as variáveis do .env.
- jsonwebtoken: cria e confere o token de login (JWT).
- bcryptjs: transforma a senha em hash antes de salvar.
- cors: só deixa o nosso site chamar a API pelo navegador.
- dotenv: lê o arquivo .env.
- nodemon: reinicia a API sozinho quando salva um arquivo.

Banco: PostgreSQL 16, rodando local na porta 5432, com o banco db-bocatto.

Ferramentas: VS Code com WSL (Ubuntu), DataGrip para mexer no banco, Figma para desenhar as telas, Git e GitHub para versionar.


Como as partes conversam
------------------------

```
Navegador (site Next.js)       http://localhost:4100
        |
        |  requisições HTTP com JSON e o token no cabeçalho
        v
API Express                    http://localhost:4444
        |
        |  consultas SQL feitas pelo Sequelize
        v
PostgreSQL                     localhost:5432, banco db-bocatto
```

O site e a API são dois projetos separados, cada um com seu package.json. O site nunca fala direto com o banco, sempre passa pela API.

A API não guarda sessão. Em toda requisição ela descobre quem é o usuário pelo token.

Dentro da API o código é separado em camadas:

- routes: qual função atende cada URL e quem pode acessar
- middlewares: o que roda antes, como conferir o login, o perfil e validar os dados
- controllers: pegam os dados da requisição e devolvem a resposta
- services: as regras mais complicadas (login e pedidos)
- models: as tabelas do banco

Uma requisição passa assim: rota, middlewares, controller, service e model. Se der erro em qualquer ponto, o erroMiddleware.js transforma em uma resposta com o código HTTP certo.


Pastas e arquivos
-----------------

```
bocatto/
  README.md                   resumo do projeto e como rodar
  api-bocatto/                a API
    server.js                 sobe o servidor
    migrations/               a estrutura do banco, uma mudança por arquivo
    seeders/                  os dados de teste
    src/
      config/                 env.js (lê e valida o .env) e database.js (conexão)
      models/                 as tabelas e os relacionamentos
      routes/                 as rotas de cada assunto
      middlewares/            login, perfil, validação e erros
      controllers/            respondem as requisições
      services/               regras do login e dos pedidos
      utils/                  os schemas do Zod e a classe AppError
  front-bocatto/              o site
    public/images/produtos/   as fotos dos produtos
    src/
      app/                    as páginas
        (auth)/               login e cadastro
        (site)/               todas as outras páginas, inclusive a /admin
      components/             os pedaços das telas, separados por assunto
      contexts/               estado global (login, carrinho e avisos)
      services/               as funções que chamam a API
      utils/                  localStorage e formatação de dinheiro e datas
  db-bocatto/sql/             scripts para apagar e recriar o banco pelo DataGrip
  docs/                       esta documentação
```

As pastas com parênteses, como (site), não aparecem na URL. Elas só servem para as páginas dividirem o mesmo layout.


API (back-end)
--------------

Quando a API sobe, o server.js faz isto, nessa ordem:

- o env.js lê o .env e confere as variáveis (se faltar alguma, a API nem sobe)
- liga o CORS e a leitura de JSON
- cria a rota /health, que testa se a API e o banco estão no ar
- registra as rotas /auth, /categorias, /produtos, /enderecos e /pedidos
- coloca o tratamento de rota que não existe (404) e o tratamento de erros
- testa a conexão com o banco e começa a escutar na porta 4444

Rotas da API. "Logado" quer dizer cliente ou admin:

- POST /auth/cadastro (público): cria a conta, sempre como cliente
- POST /auth/login (público): devolve o token e os dados do usuário
- GET /auth/me (logado): devolve quem é o usuário do token
- GET /categorias (público): lista as categorias
- POST, PUT e DELETE /categorias (admin): cria, renomeia e exclui (não exclui se tiver produto)
- GET /produtos (público): só os produtos disponíveis
- GET /produtos/todos (admin): todos, até os indisponíveis
- POST, PUT e DELETE /produtos (admin): cria, edita e exclui produto
- GET e POST /enderecos (logado): lista e cria os próprios endereços
- PUT e DELETE /enderecos/:id (logado): edita e exclui um endereço próprio
- GET /pedidos/taxa-entrega (público): devolve a taxa de entrega
- POST /pedidos (logado): cria um pedido
- GET /pedidos/meus (logado): os próprios pedidos
- PATCH /pedidos/:id/cancelar (logado): cancela um pedido próprio que ainda está pendente
- GET /pedidos (admin): os pedidos de todos os clientes
- PATCH /pedidos/:id/status (admin): avança ou cancela o pedido

Os métodos HTTP usados:

- GET para buscar
- POST para criar
- PUT para editar
- PATCH para mudar só o status do pedido
- DELETE para excluir

Pedido não tem DELETE. Cancelar é só mudar o status, assim o histórico continua.

Validação: cada rota que recebe dados passa pelo middleware validar, que usa um schema do Zod. Se o dado estiver errado, a API responde 400 dizendo qual campo está com problema. Se estiver certo, ela já limpa os dados (tira espaço, deixa o e-mail em minúsculas, deixa o CEP só com números e ignora campo que não devia vir).

Algumas regras dos schemas:

- senha com no mínimo 6 caracteres
- pedido com de 1 a 50 itens, quantidade de 1 a 99 e sem produto repetido
- preço maior que zero
- CEP no formato 00000-000 ou só os números
- foto do produto como link https ou caminho do próprio site (/images/produtos/...)

Erros e códigos de resposta:

- 200: deu certo
- 201: criou
- 204: excluiu
- 400: dado inválido, JSON quebrado ou CHECK do banco
- 401: sem login ou token vencido
- 403: está logado, mas não tem permissão (cliente em rota de admin)
- 404: não encontrou
- 409: conflito (e-mail repetido, status que não pode mudar, categoria com produto)
- 500: erro inesperado (o detalhe só aparece fora de produção)

Para avisar um erro esperado, o código lança um AppError com o código HTTP. Exemplo: throw new AppError(404, 'Produto não encontrado').


Banco de dados
--------------

Tabelas:

- usuarios: nome, e-mail (único), senha_hash, perfil (cliente ou admin) e ativo
- categorias: nome (único)
- produtos: categoria, nome, descrição, preço, foto (imagem_url) e ativo (disponível ou não)
- enderecos: o usuário, apelido (Casa, Trabalho...), rua, número, complemento, bairro, cidade e CEP
- pedidos: o usuário, o status, uma cópia do endereço, subtotal, taxa de entrega e total
- pedido_itens: o pedido, o produto, uma cópia do nome e do preço, e a quantidade

Também existem a SequelizeMeta e a SequelizeData, que o Sequelize usa para lembrar quais migrations e seeders já rodaram.

Relacionamentos:

- um usuário tem vários endereços (apagar o usuário apaga os endereços)
- um usuário tem vários pedidos (quem tem pedido não pode ser apagado)
- uma categoria tem vários produtos (categoria com produto não pode ser apagada)
- um pedido tem vários itens (apagar o pedido apaga os itens)
- um produto aparece em vários itens (excluir o produto deixa o produto_id do item vazio, mas o item continua)

Por que o pedido copia o endereço, o nome e o preço? Para o histórico não mudar. Se o cliente apagar o endereço depois, ou o restaurante mudar o preço ou excluir o produto, o pedido antigo continua mostrando o que foi comprado de verdade.

Regras que o próprio banco garante:

- o perfil só pode ser cliente ou admin
- o status só pode ser um dos cinco do fluxo
- preço maior que zero e quantidade maior que zero
- total igual a subtotal mais a taxa de entrega
- e-mail e nome de categoria sem repetir
- o mesmo produto não aparece duas vezes no mesmo pedido

Dinheiro é salvo como NUMERIC(10,2), nunca como float. A API devolve esses valores como texto ("49.90") e as contas são feitas em centavos, para não ter erro de arredondamento.

Todas as chaves estrangeiras têm índice, porque o PostgreSQL não cria sozinho.

Migrations (npm run db:migrate), na ordem:

- criar-usuarios
- criar-categorias
- criar-produtos
- criar-enderecos
- criar-pedidos
- criar-pedido-itens
- indice-pedido-itens-produto: índice no produto dos itens
- apelido-enderecos: coluna de apelido no endereço
- excluir-produto-mantem-pedidos: deixa excluir produto que já foi vendido

Seeders (npm run db:seed):

- dados-demonstracao: as contas admin@bocatto.com e cliente@bocatto.com (senha 123456), 4 categorias e 10 produtos, todos com foto
- pedidos-demonstracao: o endereço Trabalho e 3 pedidos de exemplo do cliente

Os scripts da pasta db-bocatto/sql fazem a mesma coisa pelo DataGrip. O 01 apaga tudo e o 02 cria tudo de novo com os dados de teste. Os dois só rodam se estiverem conectados no banco db-bocatto. Toda migration nova precisa ser repetida no 02_create_bocatto.sql.


Site (front-end)
----------------

Páginas:

- /login e /cadastro: entrar e criar conta
- / e /cardapio: o cardápio
- /carrinho: os itens e o resumo
- /checkout: escolher o endereço e confirmar
- /pedido-confirmado: aparece depois de confirmar o pedido
- /pedidos: os pedidos de quem está logado
- /admin: o painel com os pedidos de todo mundo (só admin)

Todas as páginas de dentro de (site) exigem login. Quem cuida disso é o AreaProtegida.jsx: sem login, manda para /login e guarda a página para voltar depois. A /admin também exige o perfil admin, e cliente que tentar abrir volta para o início.

O estado global fica em três contextos:

- AuthContext: quem está logado, login e logout
- CartContext: o carrinho e os totais
- AvisoContext: o aviso de "Adicionado ao carrinho"

O que fica salvo no navegador (localStorage):

- bocatto:sessao: o token e os dados do usuário
- bocatto:carrinho: os itens do carrinho

Quando um desses muda, a tela atualiza na hora, até em outra aba. Isso é feito no armazenamentoLocal.js com o useSyncExternalStore do React.

Toda chamada para a API passa pelos arquivos da pasta services. O api.js configura o axios: coloca o token em toda requisição e, se a API responder 401, apaga a sessão e o site volta para o login.

Componentes reaproveitados em várias telas:

- CampoTexto: campo com rótulo e mensagem de erro, usado em todos os formulários
- Modal: janela que abre por cima, usada no cadastro de produto, na exclusão e nas categorias
- Interruptor: botão liga/desliga do disponível
- ResumoPedido: o resumo de valores do carrinho e do checkout
- FormProduto: o formulário de produto do admin
- Mordida: o símbolo da marca
- Icones: os ícones, feitos em SVG no próprio projeto

Visual:

- cores da marca: laranja #e8590c, creme #fff8f1 de fundo e texto escuro #1f1612
- fontes: Bricolage Grotesque nos títulos e Inter no resto
- a mordida (círculo laranja mordido) aparece no logo, no ícone da aba e nas telas vazias


Como funciona cada fluxo
------------------------

Criar conta: o FormCadastro confere os campos e manda para POST /auth/cadastro. A API salva a senha como hash e cria um cliente. Se o e-mail já existir, volta 409 e aparece o erro no campo. Depois disso o site já faz o login sozinho.

Login: o FormLogin manda e-mail e senha para POST /auth/login. A API compara a senha com o hash e devolve o token. O site salva a sessão e manda para a página que pediu o login, ou para o cardápio. Se a senha estiver errada ou o e-mail não existir, a mensagem é a mesma.

Carrinho: o botão + do card chama o adicionar do CartContext, que salva no localStorage. O número da sacola no header muda na hora. Quando abre o carrinho, ele busca a taxa de entrega e o cardápio atual, atualiza preço e foto e tira o que saiu do cardápio.

Fazer o pedido: no checkout a pessoa escolhe o endereço (o primeiro já vem marcado). Ao confirmar, o site manda só o endereço e os ids com as quantidades. A API então:

- confere se o endereço é da própria pessoa
- confere se os produtos existem e estão disponíveis
- pega nome e preço do banco (nunca do site)
- soma em centavos e coloca a taxa de entrega
- grava o pedido e os itens juntos numa transação (ou salva tudo ou não salva nada)

Depois o site limpa o carrinho e abre a tela de pedido confirmado.

Acompanhar: a página /pedidos mostra os pedidos em andamento com a linha de etapas (Recebido, Em preparo, Saiu para entrega, Entregue) e o resto no histórico. Enquanto tiver pedido a caminho, ela atualiza a cada 20 segundos. O botão de cancelar só aparece enquanto o pedido está pendente.

Painel do admin: a /admin lista os pedidos de todos, com filtro por status, e atualiza a cada 15 segundos. Cada card tem o botão do próximo passo: Começar preparo, Saiu para entrega e Marcar como entregue.

Gestão do cardápio: o admin faz tudo na própria página do cardápio. Ele vê também os produtos indisponíveis (apagados), tem os botões Editar categorias e Novo produto no topo e, em cada card, o interruptor de disponível, o Editar e a lixeira.

Fotos dos produtos: o arquivo vai em front-bocatto/public/images/produtos e o caminho (/images/produtos/nome.jpg) vai no campo Foto do produto. Se a foto não carregar, o card mostra a inicial da categoria.


Regras de negócio
-----------------

- conta nova é sempre cliente; admin só vem do seed ou do banco
- cliente e admin fazem pedidos, e cada um só vê os próprios
- gerenciar cardápio, categorias e os pedidos de todos é só do admin
- o preço sempre vem do banco, nunca do site
- a taxa de entrega é fixa (TAXA_ENTREGA no .env, R$ 5,00)
- fluxo do pedido: pendente, em preparo, saiu para entrega, entregue
- o admin pode cancelar enquanto o pedido está pendente ou em preparo
- quem fez o pedido só pode cancelar enquanto está pendente
- produto indisponível não entra em pedido
- se o cliente cancelar e o admin avançar o pedido ao mesmo tempo, só a primeira ação vale (a outra recebe 409)


Segurança
---------

- a senha nunca é salva, só o hash do bcrypt (com salt e 10 rodadas)
- nenhuma consulta devolve o hash
- no login, a mensagem e o tempo de resposta são parecidos para e-mail que não existe e senha errada, assim não dá para descobrir quem tem conta
- o token JWT leva só o id do usuário, dura 8 horas e é assinado com uma chave de pelo menos 32 caracteres
- em toda requisição a API busca o usuário no banco, então se o perfil mudar ou a conta for desativada, vale na hora
- a permissão é conferida na API; esconder botão no site é só visual
- endereços e pedidos são sempre filtrados pelo dono
- todo dado que chega passa pelo Zod
- o CORS só libera o nosso site
- o .env não vai para o Git

O que ainda não tem: limite de tentativas de login, cabeçalhos de segurança (helmet) e token em cookie em vez do localStorage. A senha 123456 das contas de teste é só para desenvolvimento.


Como rodar
----------

Portas: site na 4100, API na 4444 e PostgreSQL na 5432.

Contas de teste (senha 123456 nas duas):

- admin@bocatto.com
- cliente@bocatto.com

```
cd api-bocatto
npm ci
cp .env.example .env        (preencher a senha do banco e o JWT_SECRET)
npm run db:migrate
npm run db:seed
npm run dev

cd ../front-bocatto
npm ci
npm run dev
```

Depois é só abrir http://localhost:4100.

Variáveis do .env da API:

- POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DATABASE, POSTGRES_USER e POSTGRES_PASSWORD: a conexão com o banco
- JWT_SECRET: chave do token (mínimo 32 caracteres)
- JWT_EXPIRES_IN: validade do token (8h)
- TAXA_ENTREGA: taxa de entrega (5.00)
- CORS_ORIGINS: o endereço do site (http://localhost:4100)
- PORT: porta da API (4444)
- SEED_SENHA: senha das contas de teste (123456)


Como mexer no projeto
---------------------

Colocar foto em um produto: salvar o arquivo em front-bocatto/public/images/produtos, entrar como admin, clicar em Editar no produto e colocar /images/produtos/nome-do-arquivo.jpg no campo Foto.

Criar uma página nova: criar a pasta dentro de front-bocatto/src/app/(site) com um page.jsx. Ela já vem com login e header. Se for só para admin, colocar o conteúdo dentro de AreaProtegida com perfil="admin" e proteger também as rotas da API com exigirPerfil('admin').

Criar uma rota nova na API: fazer o schema em utils, a função no controller (e no service, se tiver regra), a linha na rota com quem pode acessar e a função no services do site.

Adicionar uma coluna no banco: rodar npm run migration:nova nome-da-mudanca, escrever o up e o down, rodar npm run db:migrate, colocar o campo no model e nos schemas, e repetir a mudança no 02_create_bocatto.sql.

Transformar alguém em admin, pelo DataGrip:

```
UPDATE usuarios SET perfil = 'admin' WHERE email = 'pessoa@email.com';
```


Padrões do código
-----------------

- nomes e comentários em português
- dinheiro em centavos nas contas
- datas nas colunas criado_em e atualizado_em
- no site, os imports usam @/ para apontar para a pasta src
- um componente por arquivo
- toda tela que busca dados trata carregando, erro e lista vazia
- toda mudança no banco é feita por migration
- commits no padrão feat:, fix:, docs:, chore:


O que ainda dá para melhorar
----------------------------

- testes automatizados
- tela para editar e excluir endereço (a API já tem)
- pagamento
- upload de foto pelo site
- limite de tentativas de login
- paginação na lista de pedidos do admin
- atualização em tempo real em vez de buscar de tempos em tempos
- tela para gerenciar usuários


Glossário
---------

- API REST: serviço que responde URLs com dados em JSON, usando GET, POST, PUT, PATCH e DELETE
- JWT: token assinado que diz quem está logado
- hash (bcrypt): a senha transformada de um jeito que não dá para desfazer
- ORM: biblioteca para usar o banco com objetos em vez de SQL puro
- migration: arquivo que muda a estrutura do banco, em ordem
- seeder: arquivo que coloca dados iniciais no banco
- transação: um grupo de operações no banco que acontece inteiro ou não acontece
- middleware: função que roda antes do controller
- CORS: regra do navegador que diz quais sites podem chamar a API
- localStorage: lugar do navegador onde dá para guardar dados que continuam depois de recarregar a página
- 401 e 403: 401 é quando não está logado, 403 é quando está logado mas não tem permissão
