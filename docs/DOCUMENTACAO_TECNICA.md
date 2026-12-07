# Bocatto: documentação técnica

Este documento explica **tudo o que existe no projeto**: o que cada tecnologia faz,
como as pastas estão organizadas, o que cada arquivo faz e como cada funcionalidade
funciona, do clique na tela até o banco de dados.

- Visão rápida e como rodar: [README.md](../README.md).
- Instalação do banco passo a passo: [CONFIGURACAO_BANCO.md](CONFIGURACAO_BANCO.md).

---

## Sumário

1. [Visão geral](#1-visão-geral)
2. [Tecnologias e ferramentas](#2-tecnologias-e-ferramentas)
3. [Arquitetura](#3-arquitetura)
4. [Estrutura de pastas, arquivo por arquivo](#4-estrutura-de-pastas-arquivo-por-arquivo)
5. [Back-end (API)](#5-back-end-api)
6. [Banco de dados](#6-banco-de-dados)
7. [Front-end (site)](#7-front-end-site)
8. [Fluxos passo a passo](#8-fluxos-passo-a-passo)
9. [Regras de negócio](#9-regras-de-negócio)
10. [Segurança](#10-segurança)
11. [Configuração e execução](#11-configuração-e-execução)
12. [Convenções de código](#12-convenções-de-código)
13. [Como estender o projeto](#13-como-estender-o-projeto)
14. [Histórico do desenvolvimento](#14-histórico-do-desenvolvimento)
15. [Limitações e próximos passos](#15-limitações-e-próximos-passos)
16. [Glossário](#16-glossário)

---

## 1. Visão geral

O **Bocatto** é um sistema de delivery para **um único restaurante**. São três partes:

| Parte | Pasta | Papel |
|---|---|---|
| **Site** (front-end) | `front-bocatto/` | as telas que a pessoa usa no navegador |
| **API** (back-end) | `api-bocatto/` | regras de negócio, segurança e acesso ao banco |
| **Banco de dados** | PostgreSQL + `db-bocatto/sql/` | guarda usuários, cardápio, endereços e pedidos |

### Perfis de usuário

Toda conta tem um **perfil** (coluna `perfil` da tabela `usuarios`):

| Perfil | Como é criado | O que pode fazer |
|---|---|---|
| `cliente` | pela tela "Criar conta" | ver o cardápio, montar o carrinho, cadastrar endereços, fazer, acompanhar e cancelar os próprios pedidos |
| `admin` | pelo seed, pelo script SQL ou por `UPDATE` no banco | **tudo o que o cliente faz**, mais a gestão do cardápio (na própria página do cardápio) e o painel `/admin`, com os pedidos de todos os clientes |

Cliente e admin usam **as mesmas páginas**. O admin vê alguns botões a mais e tem
acesso a uma página exclusiva: `/admin`.

### Números do projeto

- **API:** 9 migrations, 2 seeders, 6 tabelas, 5 grupos de rotas, 22 endpoints (mais o `/health`).
- **Site:** 9 páginas (mais a 404), 36 arquivos de componentes, 3 contextos, 5 arquivos de serviço.
- **Código:** cerca de 5.400 linhas, todo em JavaScript (sem TypeScript), com nomes e
  comentários em português.

---

## 2. Tecnologias e ferramentas

### 2.1 Front-end (`front-bocatto/`)

| Tecnologia | Versão | O que é | Como é usada no Bocatto |
|---|---|---|---|
| **Next.js** | 16.3 | framework de React para sites | rotas por pastas (App Router), layouts compartilhados, build otimizado, servidor de desenvolvimento com Turbopack |
| **React** | 19.2 | biblioteca de interfaces em componentes | todas as telas são componentes; estado com `useState`, efeitos com `useEffect`, estado global com Context |
| **Tailwind CSS** | 4.3 | CSS por classes utilitárias (`bg-marca`, `rounded-full`...) | todo o visual. As cores da marca são definidas uma vez em `globals.css` (`@theme`) e viram classes |
| **@tailwindcss/postcss** | 4.3 | plugin que processa o Tailwind | configurado em `postcss.config.mjs` |
| **axios** | 1.20 | cliente HTTP | chamadas à API, com o token enviado automaticamente (interceptor) |
| **next/font** | (do Next) | carrega fontes do Google sem depender do Google em tempo de execução | Bricolage Grotesque (títulos) e Inter (texto) |
| **ESLint** + `eslint-config-next` | 9.39 | verificador de padrão de código | `npm run lint`; regras do Next (Core Web Vitals) |

Não usamos biblioteca de componentes prontos nem de ícones: botões, campos, modal,
interruptor e ícones foram feitos no próprio projeto (pasta `components/ui/`).

### 2.2 Back-end (`api-bocatto/`)

| Tecnologia | Versão | O que é | Como é usada no Bocatto |
|---|---|---|---|
| **Node.js** | ≥ 20.11 (dev: 20.20) | executa JavaScript no servidor | roda a API. Usa módulos ES (`import`/`export`) |
| **Express** | 5.2 | framework de servidor HTTP | rotas, middlewares e respostas JSON. Na versão 5, um erro lançado dentro de uma função `async` chega sozinho ao tratador de erros |
| **Sequelize** | 6.37 | ORM: trabalha com o banco usando objetos JavaScript | models (tabelas), consultas, transações e associações |
| **sequelize-cli** | 6.6 | linha de comando do Sequelize | roda as migrations (estrutura) e os seeders (dados) |
| **pg** / **pg-hstore** | 8.23 / 2.3 | driver do PostgreSQL | usados pelo Sequelize para conversar com o banco |
| **Zod** | 4.6 | validação de dados por "schemas" | valida o corpo de cada requisição e as variáveis do `.env` |
| **jsonwebtoken** | 9.0 | gera e confere tokens JWT | login: o token identifica o usuário nas próximas requisições |
| **bcryptjs** | 3.0 | hash de senhas | a senha nunca é guardada; só o hash (10 rodadas) |
| **cors** | 2.8 | controle de quais sites podem chamar a API | só o front configurado em `CORS_ORIGINS` |
| **dotenv** | 17.4 | lê o arquivo `.env` | carrega as variáveis de ambiente |
| **nodemon** (dev) | 3.1 | reinicia o programa ao salvar | `npm run dev` |

### 2.3 Banco de dados

| Tecnologia | Versão | Uso |
|---|---|---|
| **PostgreSQL** | 16.15 | banco relacional local (`localhost:5432`, banco `db-bocatto`, usuário `postgres`) |

### 2.4 Ferramentas de desenvolvimento

| Ferramenta | Uso |
|---|---|
| **Figma** | desenho das telas (cardápio, pedidos, login, carrinho, endereço, pedido confirmado) |
| **VS Code** + **WSL (Ubuntu)** | editor e ambiente Linux no Windows |
| **DataGrip** | consultas ao banco e execução dos scripts SQL |
| **Git** + **GitHub** | controle de versão (`github.com/vitorborgesz/bocatto`) |
| **npm** | instalação de dependências e scripts |

---

## 3. Arquitetura

```
┌──────────────────────────────┐
│ Navegador                    │   http://localhost:4100
│ Site Next.js (React)         │   sessão e carrinho no localStorage
└──────────────┬───────────────┘
               │ HTTP + JSON
               │ Authorization: Bearer <token>
┌──────────────▼───────────────┐
│ API Express                  │   http://localhost:4444
│ rota → middlewares →         │
│ controller → service → model │
└──────────────┬───────────────┘
               │ SQL (Sequelize)
┌──────────────▼───────────────┐
│ PostgreSQL 16                │   localhost:5432 · banco db-bocatto
└──────────────────────────────┘
```

- O **site** e a **API** são projetos independentes, cada um com seu `package.json`. Eles
  se comunicam **só por HTTP**. O site nunca fala direto com o banco.
- A API é **stateless**: não guarda sessão em memória. Quem está logado é descoberto em
  cada requisição pelo token.
- Os **valores** (preços, totais) e as **permissões** são decididos **na API**. O site só
  exibe.

### Caminho de uma requisição na API

```
Requisição  →  server.js (CORS, leitura do JSON)
            →  routes/        qual função atende esta URL e método
            →  middlewares/   autenticar? exigirPerfil? validar o corpo?
            →  controllers/   pega os dados da requisição e chama o service
            →  services/      regra de negócio (quando há)
            →  models/        consulta ao banco (Sequelize)
            ←  resposta JSON
Se algo falhar em qualquer etapa → erroMiddleware.js devolve { erro: "..." } com o código certo.
```

---

## 4. Estrutura de pastas, arquivo por arquivo

### 4.1 Raiz

```
bocatto/
├── README.md               visão geral e como rodar
├── api-bocatto/            API (Node + Express + Sequelize)
├── front-bocatto/          site (Next.js + React + Tailwind)
├── db-bocatto/sql/         scripts SQL para recriar o banco pelo DataGrip
└── docs/                   esta documentação e o guia do banco
```

### 4.2 API (`api-bocatto/`)

```
api-bocatto/
├── server.js                      sobe o Express: CORS, JSON, /health, rotas e tratamento de erros
├── package.json                   dependências e scripts (dev, start, db:migrate, db:seed...)
├── .env.example                   modelo das variáveis de ambiente (o .env real não vai para o Git)
├── .sequelizerc                   diz ao sequelize-cli onde ficam a conexão, migrations e seeders
├── migrations/                    estrutura do banco, em ordem (ver seção 6.3)
│   └── package.json               {"type":"commonjs"}: o CLI lê migrations em CommonJS
├── seeders/                       dados de demonstração (ver seção 6.4)
│   └── package.json               {"type":"commonjs"}
└── src/
    ├── config/
    │   ├── env.js                 lê o .env e VALIDA cada variável com Zod; a API não sobe se faltar algo
    │   └── database.js            conexão Sequelize (usada pela API e pelo CLI)
    ├── models/
    │   ├── index.js               cria os models e liga os relacionamentos
    │   ├── usuarioModel.js        usuários (perfil cliente/admin; o hash nunca sai nas consultas)
    │   ├── categoriaModel.js      categorias do cardápio
    │   ├── produtoModel.js        produtos (preço DECIMAL, foto, disponível)
    │   ├── enderecoModel.js       endereços do usuário (com apelido)
    │   ├── pedidoModel.js         pedidos (status, cópia do endereço, valores) e a lista STATUS_PEDIDO
    │   └── pedidoItemModel.js     itens do pedido (cópia de nome e preço)
    ├── routes/                    uma por recurso: auth, categoria, produto, endereco, pedido
    ├── middlewares/
    │   ├── authMiddleware.js      autenticar (confere o token) e exigirPerfil (confere o perfil)
    │   ├── validacaoMiddleware.js validar(schema): confere o corpo com Zod
    │   └── erroMiddleware.js      rotaNaoEncontrada (404) e tratarErros (todos os erros)
    ├── controllers/               recebem a requisição e devolvem a resposta (um por recurso)
    ├── services/
    │   ├── authService.js         cadastro, login, token, busca do usuário ativo
    │   └── pedidoService.js       criação do pedido, listagens e fluxo de status
    └── utils/
        ├── appError.js            classe de erro com código HTTP: throw new AppError(404, '...')
        └── *Schema.js             schemas Zod: auth, categoria, produto, endereco, pedido
```

### 4.3 Site (`front-bocatto/`)

```
front-bocatto/
├── package.json             dependências e scripts (dev na porta 4100, build, start, lint)
├── next.config.mjs          configuração do Next (padrão)
├── jsconfig.json            atalho de import: "@/..." aponta para "src/..."
├── postcss.config.mjs       liga o Tailwind
├── eslint.config.mjs        regras de padrão de código
├── .env.example             NEXT_PUBLIC_API_URL (opcional)
├── public/images/produtos/  fotos dos produtos, servidas em /images/produtos/...
└── src/
    ├── app/                         ROTAS: cada pasta com page.jsx vira uma URL
    │   ├── layout.jsx               layout raiz: <html>, fontes, título das abas, Providers
    │   ├── globals.css              Tailwind + cores da marca (@theme) + animação do aviso
    │   ├── icon.svg                 ícone da aba (a "mordida")
    │   ├── not-found.jsx            página 404
    │   ├── (auth)/                  grupo das telas de entrada (sem header)
    │   │   ├── layout.jsx           logo no topo e formulário centralizado
    │   │   ├── login/page.jsx       /login
    │   │   └── cadastro/page.jsx    /cadastro
    │   └── (site)/                  grupo do site, igual para cliente e admin
    │       ├── layout.jsx           exige login e mostra o Header
    │       ├── page.jsx             /           (cardápio)
    │       ├── cardapio/page.jsx    /cardapio
    │       ├── carrinho/page.jsx    /carrinho
    │       ├── checkout/page.jsx    /checkout   (endereço e confirmação)
    │       ├── pedido-confirmado/   /pedido-confirmado?pedido=123
    │       ├── pedidos/page.jsx     /pedidos    (meus pedidos)
    │       └── admin/page.jsx       /admin      (painel: única página só para admin)
    ├── components/
    │   ├── Providers.jsx            junta os contextos (Auth → Cart → Aviso)
    │   ├── layout/Header.jsx        header do site: logo, menu, usuário, sacola
    │   ├── auth/                    FormLogin, FormCadastro, AreaProtegida, destino.js
    │   ├── cardapio/                Cardapio (página), CardProduto, ControlesAdmin
    │   ├── carrinho/                Carrinho, ItemCarrinho, ResumoPedido, CarrinhoVazio,
    │   │                            AvisoRemovidos, useDadosCarrinho
    │   ├── checkout/                Checkout, CardEndereco, FormEndereco, PedidoConfirmado
    │   ├── pedidos/                 MeusPedidos, PedidoEmAndamento, LinhaPedido, DetalhesPedido,
    │   │                            AcoesPedido, statusPedido
    │   ├── admin/                   PainelPedidos, CardPedidoAdmin, FormProduto,
    │   │                            ConfirmarExclusao, PainelCategorias
    │   └── ui/                      peças genéricas: CampoTexto, Icones, Interruptor,
    │                                LinkVoltar, Modal, Mordida
    ├── contexts/
    │   ├── AuthContext.jsx          sessão (usuário e token), login, logout
    │   ├── CartContext.jsx          carrinho: adicionar, alterar, sincronizar, limpar, totais
    │   └── AvisoContext.jsx         aviso rápido no rodapé ("Adicionado ao carrinho")
    ├── services/                    toda chamada à API passa por aqui
    │   ├── api.js                   instância do axios (endereço, token, sessão vencida)
    │   ├── authService.js           login, cadastro
    │   ├── cardapioService.js       categorias e produtos (leitura e gestão)
    │   ├── enderecoService.js       listar e criar endereços
    │   └── pedidoService.js         pedidos (pessoais e gestão) e taxa de entrega
    └── utils/
        ├── armazenamentoLocal.js    leitura/escrita no localStorage com atualização da tela
        └── formatadores.js          moeda (R$), data do pedido ("Hoje, 19:42"), CEP
```

### 4.4 Banco e documentação

```
db-bocatto/sql/
├── 01_drop_bocatto.sql      apaga todas as tabelas do Bocatto (o banco continua existindo)
└── 02_create_bocatto.sql    cria todas as tabelas + dados de teste (igual às migrations)
docs/
├── DOCUMENTACAO_TECNICA.md  este documento
└── CONFIGURACAO_BANCO.md    instalação do PostgreSQL, .env, migrations, backup, DataGrip
```

---

## 5. Back-end (API)

### 5.1 Inicialização (`server.js` e `config/`)

1. `config/env.js` lê o `api-bocatto/.env` e valida as variáveis com Zod. Se algo estiver
   errado (ex.: `JWT_SECRET` com menos de 32 caracteres), a API **mostra qual variável
   tem problema e não sobe**.
2. `config/database.js` cria a conexão Sequelize. Todos os models usam `criado_em` e
   `atualizado_em` como colunas de data.
3. `server.js`:
   - liga o **CORS** (só as origens de `CORS_ORIGINS`) e a leitura de JSON;
   - cria `GET /health`, que testa a API **e** o banco (`SELECT 1`);
   - registra as rotas: `/auth`, `/categorias`, `/produtos`, `/enderecos`, `/pedidos`;
   - por último, o 404 de rota inexistente e o tratador de erros;
   - testa a conexão com o banco e começa a escutar na porta `PORT` (4444).

### 5.2 Models e relacionamentos (`models/`)

Cada model descreve uma tabela. Os relacionamentos ficam em `models/index.js`:

| Relacionamento | Nome usado nas consultas |
|---|---|
| Usuario 1—N Endereco | `usuario.enderecos`, `endereco.usuario` |
| Usuario 1—N Pedido | `usuario.pedidos`, `pedido.cliente` |
| Categoria 1—N Produto | `categoria.produtos`, `produto.categoria` |
| Pedido 1—N PedidoItem | `pedido.itens`, `item.pedido` |
| Produto 1—N PedidoItem | `item.produto` |

Detalhes importantes:
- **Usuario** tem `defaultScope` que **exclui o `senha_hash`** de toda consulta. Só o login
  usa `Usuario.unscoped()` para conferir a senha.
- **Pedido** exporta `STATUS_PEDIDO`, a lista dos status válidos.
- Valores monetários são `DECIMAL(10,2)`. O driver devolve como **texto** (`"49.90"`),
  para não perder precisão.

### 5.3 Rotas e permissões (`routes/`)

Cada rota declara quem pode acessá-la usando os middlewares:

- **público:** sem middleware;
- **logado:** `autenticar` + `exigirPerfil('cliente', 'admin')`;
- **admin:** `autenticar` + `exigirPerfil('admin')`.

| Método | Rota | Acesso | Corpo / parâmetros | Resposta |
|---|---|---|---|---|
| GET | `/health` | público | — | `{ status, banco }` (503 se o banco cair) |
| POST | `/auth/cadastro` | público | `{ nome, email, senha }` | usuário criado (sempre `cliente`), 201 |
| POST | `/auth/login` | público | `{ email, senha }` | `{ token, usuario }` |
| GET | `/auth/me` | logado | — | usuário do token |
| GET | `/categorias` | público | — | categorias (ordem alfabética) |
| POST | `/categorias` | admin | `{ nome }` | categoria criada |
| PUT | `/categorias/:id` | admin | `{ nome }` | categoria renomeada |
| DELETE | `/categorias/:id` | admin | — | 204; **409** se tiver produtos |
| GET | `/produtos` | público | `?categoria_id=` opcional | só produtos **disponíveis**, com a categoria |
| GET | `/produtos/todos` | admin | — | todos, inclusive indisponíveis |
| POST | `/produtos` | admin | `{ categoria_id, nome, descricao?, preco, imagem_url?, ativo? }` | produto criado |
| PUT | `/produtos/:id` | admin | qualquer campo acima (parcial) | produto atualizado |
| DELETE | `/produtos/:id` | admin | — | 204 |
| GET | `/enderecos` | logado | — | endereços **do próprio usuário** |
| POST | `/enderecos` | logado | `{ apelido?, rua, numero, complemento?, bairro, cidade, cep }` | endereço criado |
| PUT | `/enderecos/:id` | logado | campos acima (parcial) | endereço atualizado (só se for dele) |
| DELETE | `/enderecos/:id` | logado | — | 204 (só se for dele) |
| GET | `/pedidos/taxa-entrega` | público | — | `{ taxa_entrega: "5.00" }` |
| POST | `/pedidos` | logado | `{ endereco_id, itens: [{ produto_id, quantidade }] }` | pedido criado, com itens |
| GET | `/pedidos/meus` | logado | — | pedidos **do próprio usuário** |
| PATCH | `/pedidos/:id/cancelar` | logado | — | cancela o **próprio** pedido (só `pendente`) |
| GET | `/pedidos` | admin | `?status=` opcional | todos os pedidos, com itens e cliente |
| PATCH | `/pedidos/:id/status` | admin | `{ status }` | pedido com o novo status (segue o fluxo) |

### 5.4 Middlewares (`middlewares/`)

| Middleware | O que faz |
|---|---|
| `autenticar` | Lê o cabeçalho `Authorization: Bearer <token>` e confere a assinatura e a validade. Depois **busca o usuário no banco**, ativo, e coloca em `req.usuario`. Sem token, ou com token inválido ou vencido, responde 401. |
| `exigirPerfil(...perfis)` | Compara `req.usuario.perfil` com os perfis permitidos. Se não bater, responde 403. |
| `validar(schema)` | Confere `req.body` com o schema Zod. Se falhar, responde 400 com a lista de erros por campo. Se passar, troca o corpo pelos dados **já limpos**: espaços cortados, e-mail em minúsculas, CEP só com dígitos e campos desconhecidos descartados. |
| `rotaNaoEncontrada` | 404 para URLs que não existem. |
| `tratarErros` | Converte qualquer erro em uma resposta JSON padronizada (tabela abaixo). |

**Tratamento de erros (`erroMiddleware.js`):**

| Erro | Código | Resposta |
|---|---|---|
| `AppError` lançado pelo código | o código do erro | `{ erro: mensagem }` |
| valor único repetido (ex.: e-mail) | 409 | "Já existe um registro com esses dados" |
| validação do Sequelize | 400 | "Dados inválidos" + detalhes |
| chave estrangeira violada | 409 | "Registro relacionado não existe ou ainda está em uso" |
| `CHECK` do banco violado | 400 | "Dados inválidos" |
| id com formato errado (ex.: `/produtos/abc`) | 400 | "Parâmetro inválido" |
| JSON malformado no corpo | 400 | "JSON inválido" |
| qualquer outro | 500 | "Erro interno do servidor" (detalhe técnico só fora de produção) |

### 5.5 Controllers e services

- **Controllers** cuidam só do HTTP: pegam os dados de `req`, chamam a lógica e respondem.
- **Services** guardam as regras mais complexas, separadas do HTTP:
  - `authService.js`:
    - `cadastrar`: gera o hash da senha e cria sempre um `cliente`. Um e-mail repetido vira 409;
    - `login`: confere a senha com um tempo de resposta parecido para e-mails que existem e
      que não existem, e devolve o token;
    - `gerarToken`, `verificarToken` (HS256 fixo) e `buscarUsuarioAtivo`.
  - `pedidoService.js`:
    - `criar`: endereço do dono, produtos disponíveis, preços do banco, soma em centavos
      e gravação numa transação;
    - `listarDoCliente` e `listarTodos`;
    - `cancelarPeloCliente`, só `pendente`;
    - `alterarStatus`, seguindo `TRANSICOES_ADMIN`;
    - `trocarStatus` com proteção contra alteração simultânea.

### 5.6 Validações (schemas Zod em `utils/`)

| Schema | Regras |
|---|---|
| `cadastroSchema` | nome 2–120; e-mail válido (minúsculas, sem espaços); senha mínima de 6 e máxima de 72 bytes (limite do bcrypt) |
| `loginSchema` | e-mail válido; senha não vazia |
| `categoriaSchema` | nome 2–60 |
| `produtoSchema` | categoria obrigatória; nome 2–120; descrição até 1000; preço > 0; foto `https://...` ou caminho `/images/...` (sem `//` nem `..`); `ativo` booleano. Na edição, tudo opcional. |
| `enderecoSchema` | apelido até 40 (vazio vira `null`); rua 2–150; número 1–20; complemento até 100; bairro e cidade 2–100; CEP `00000-000` ou `00000000`, guardado só com dígitos. Na edição, tudo opcional. |
| `pedidoSchema` | `endereco_id` obrigatório; de 1 a 50 itens; quantidade de 1 a 99; sem produto repetido |
| `statusPedidoSchema` | status precisa estar em `STATUS_PEDIDO` |

---

## 6. Banco de dados

### 6.1 Tabelas e colunas

**`usuarios`**

| Coluna | Tipo | Regra |
|---|---|---|
| id | serial | chave primária |
| nome | varchar(120) | obrigatório |
| email | varchar(254) | obrigatório, **único** |
| senha_hash | varchar(255) | hash bcrypt |
| perfil | varchar(20) | `cliente` (padrão) ou `admin`: `CHECK ck_usuarios_perfil` |
| ativo | boolean | padrão `true`; conta desativada não consegue usar a API |
| criado_em, atualizado_em | timestamptz | padrão `now()` |

**`categorias`**: id, nome varchar(60) **único**, criado_em, atualizado_em.

**`produtos`**

| Coluna | Tipo | Regra |
|---|---|---|
| categoria_id | integer | FK → categorias, **RESTRICT** (categoria com produtos não pode ser apagada) |
| nome | varchar(120) | obrigatório |
| descricao | text | opcional |
| preco | numeric(10,2) | `CHECK ck_produtos_preco` (> 0) |
| imagem_url | varchar(500) | opcional: link ou caminho da foto |
| ativo | boolean | `true` = aparece no cardápio do cliente |

**`enderecos`**: usuario_id (FK → usuarios, **CASCADE**: apagar o usuário apaga os
endereços), rua, numero, complemento, bairro, cidade, cep (8 dígitos), apelido (até 40).

**`pedidos`**

| Coluna | Tipo | Regra |
|---|---|---|
| usuario_id | integer | FK → usuarios, **RESTRICT** (quem tem pedido não pode ser apagado) |
| status | varchar(30) | padrão `pendente`; `CHECK ck_pedidos_status` (os 5 status) |
| endereco_rua … endereco_cep | varchar | **cópia** do endereço no momento do pedido |
| subtotal, taxa_entrega, total | numeric(10,2) | `CHECK ck_pedidos_valores`: valores ≥ 0 **e** `total = subtotal + taxa_entrega` |

**`pedido_itens`**

| Coluna | Tipo | Regra |
|---|---|---|
| pedido_id | integer | FK → pedidos, **CASCADE** |
| produto_id | integer, aceita nulo | FK → produtos, **SET NULL**: excluir o produto mantém o item no histórico |
| nome_produto | varchar(120) | **cópia** do nome na hora da compra |
| preco_unitario | numeric(10,2) | **cópia** do preço; `CHECK` > 0 |
| quantidade | integer | `CHECK` > 0 |
| — | — | `UNIQUE (pedido_id, produto_id)`: o mesmo produto não aparece duas vezes no pedido |

**Índices:**
- `ix_produtos_categoria`, `ix_enderecos_usuario`, `ix_pedidos_usuario`, `ix_pedidos_status`
  e `ix_pedido_itens_produto`;
- mais os índices criados pelas chaves únicas.

O PostgreSQL não cria índice para chave estrangeira sozinho, por isso eles foram
criados à mão.

**Tabelas de controle:** `SequelizeMeta` (migrations aplicadas) e `SequelizeData`
(seeders aplicados).

### 6.2 Por que copiar dados para o pedido?

O pedido guarda **cópias** do endereço e, em cada item, do nome e do preço do produto.
Assim, o histórico continua correto mesmo que depois:
- o cliente edite ou apague o endereço;
- o restaurante mude o preço, renomeie ou exclua o produto.

### 6.3 Migrations (`api-bocatto/migrations/`)

Cada migration é uma alteração da estrutura, aplicada em ordem pelo `npm run db:migrate`:

| Migration | O que faz |
|---|---|
| `20261117000001-criar-usuarios` | tabela `usuarios` + CHECK do perfil |
| `20261117000002-criar-categorias` | tabela `categorias` |
| `20261117000003-criar-produtos` | tabela `produtos` + CHECK do preço + índice |
| `20261117000004-criar-enderecos` | tabela `enderecos` + índice |
| `20261117000005-criar-pedidos` | tabela `pedidos` + CHECKs de status e valores + índices |
| `20261117000006-criar-pedido-itens` | tabela `pedido_itens` + CHECKs + UNIQUE |
| `20261118000001-indice-pedido-itens-produto` | índice em `pedido_itens.produto_id` |
| `20261119000001-apelido-enderecos` | coluna `apelido` nos endereços |
| `20261123000001-excluir-produto-mantem-pedidos` | FK do item para o produto passa a `ON DELETE SET NULL` |

### 6.4 Seeders (`api-bocatto/seeders/`)

| Seeder | Cria |
|---|---|
| `20261117000001-dados-demonstracao` | `admin@bocatto.com`, `cliente@bocatto.com` (endereço "Casa"), 4 categorias, 10 produtos (todos com foto) |
| `20261118000002-pedidos-demonstracao` | endereço "Trabalho" e 3 pedidos do cliente: entregue, cancelado e em preparo |

A senha das contas vem de `SEED_SENHA` no `.env` (`123456` em desenvolvimento). Os
seeders ficam registrados em `SequelizeData`, então rodar de novo não duplica os dados.

### 6.5 Scripts SQL (`db-bocatto/sql/`)

São o atalho pelo DataGrip: o `01` apaga tudo e o `02` recria a estrutura **igual às
migrations**, com os dados de teste. Detalhes:
- **Trava de segurança:** o script só roda conectado ao banco `db-bocatto`.
- **Transação única:** se algo falhar no meio, nada é aplicado.
- **Controle do Sequelize:** o `02` preenche `SequelizeMeta` e `SequelizeData`, então o
  Sequelize entende que está tudo aplicado.

> Toda migration nova precisa ser repetida no `02_create_bocatto.sql`.

---

## 7. Front-end (site)

### 7.1 Rotas e layouts (App Router)

No Next.js, **cada pasta dentro de `src/app` com um `page.jsx` vira uma URL**. Pastas
entre parênteses, como `(auth)` e `(site)`, são **grupos de rotas**: não aparecem na URL
e servem para compartilhar um layout.

| Layout | Aplica-se a | O que faz |
|---|---|---|
| `app/layout.jsx` | todo o site | `<html lang="pt-BR">`, fontes, título das abas (`"%s - Bocatto"`), `Providers` |
| `app/(auth)/layout.jsx` | `/login`, `/cadastro` | logo no topo e formulário centralizado, sem header |
| `app/(site)/layout.jsx` | todas as outras páginas | exige login (`AreaProtegida`) e mostra o `Header` |

| URL | Arquivo | Componente principal | Quem acessa |
|---|---|---|---|
| `/login` | `(auth)/login/page.jsx` | `FormLogin` | todos |
| `/cadastro` | `(auth)/cadastro/page.jsx` | `FormCadastro` | todos |
| `/` e `/cardapio` | `(site)/page.jsx`, `(site)/cardapio/page.jsx` | `Cardapio` | logado |
| `/carrinho` | `(site)/carrinho/page.jsx` | `Carrinho` | logado |
| `/checkout` | `(site)/checkout/page.jsx` | `Checkout` | logado |
| `/pedido-confirmado` | `(site)/pedido-confirmado/page.jsx` | `PedidoConfirmado` | logado |
| `/pedidos` | `(site)/pedidos/page.jsx` | `MeusPedidos` | logado |
| `/admin` | `(site)/admin/page.jsx` | `PainelPedidos` | **só admin** |
| qualquer outra | `not-found.jsx` | página 404 | todos |

A maioria dos componentes é de **cliente** (`'use client'` no topo), porque depende da
sessão e do carrinho, que ficam no navegador. A página `/pedido-confirmado` lê o número
do pedido da URL no servidor (`searchParams`).

### 7.2 Estado global (contextos)

`Providers.jsx` envolve o site com três contextos, nesta ordem:

| Contexto | Hook | Guarda | Funções |
|---|---|---|---|
| `AuthContext` | `useAuth()` | `usuario`, `carregando` | `login(credenciais)`, `logout()` |
| `CartContext` | `useCart()` | `itens`, `quantidadeTotal`, `subtotal`, `carregando` | `adicionar`, `alterarQuantidade`, `sincronizar`, `limpar` |
| `AvisoContext` | `useAviso()` | o aviso atual | `avisar({ titulo, texto, acao })` |

**Persistência no navegador (`utils/armazenamentoLocal.js`):**

| Chave no `localStorage` | Conteúdo |
|---|---|
| `bocatto:sessao` | `{ token, usuario }` |
| `bocatto:carrinho` | `{ itens: [{ id, nome, preco, descricao, imagem_url, categoria, quantidade }] }` |

O hook `useArmazenamentoLocal` usa o `useSyncExternalStore` do React. Toda gravação
dispara um evento, e qualquer componente que lê aquela chave **atualiza na hora**,
inclusive em outras abas. Na primeira renderização (servidor), o valor é `undefined`,
o que permite mostrar "carregando" em vez de um carrinho vazio falso.

### 7.3 Comunicação com a API (`services/`)

- `services/api.js` cria a instância do **axios**:
  - endereço da API: `NEXT_PUBLIC_API_URL`, ou `http://localhost:4444` por padrão;
  - **interceptor de requisição:** envia o token em toda chamada;
  - **interceptor de resposta:** se vier **401** com uma sessão salva, a sessão é apagada,
    e a `AreaProtegida` manda para o login;
  - `mensagemDeErro(erro, padrao)` pega a mensagem enviada pela API.
- Os componentes **não usam o axios direto**: chamam funções como `listarProdutos()`,
  `criarPedido()` e `alterarStatusPedido()`.

### 7.4 Componentes por pasta

| Pasta | Componente | Função |
|---|---|---|
| `layout/` | `Header` | logo, menu (Cardápio, Meus pedidos e, para o admin, Painel), menu do usuário (Olá, Meus pedidos, Painel, Sair) e sacola com a quantidade |
| `auth/` | `AreaProtegida` | mostra o conteúdo só para quem está logado (e com o perfil exigido); guarda a página de origem em `?voltar=` |
| | `FormLogin`, `FormCadastro` | formulários com validação e mensagens da API; depois de entrar, redirecionam |
| | `destino.js` | decide para onde ir depois do login, aceitando só caminhos internos no `voltar` |
| `cardapio/` | `Cardapio` | página do cardápio: chips de categoria (com "Todos"), grade de produtos, barra "Ver carrinho" no celular e, **para o admin**, os botões "Editar categorias" e "+ Novo produto" com as janelas de gestão |
| | `CardProduto` | card do produto: foto ou inicial, nome, descrição, preço e botão "+". Indisponível aparece apagado e sem "+" (só o admin vê esses) |
| | `ControlesAdmin` | barra do card que só o admin vê: interruptor de disponível, "Editar" e lixeira |
| `carrinho/` | `Carrinho`, `ItemCarrinho` | lista com quantidade (− / +, de 1 a 99), remover e preço da linha |
| | `ResumoPedido` | card de subtotal, taxa e total (usado no carrinho e no checkout) |
| | `useDadosCarrinho` | busca a taxa de entrega e **sincroniza** o carrinho com o cardápio atual |
| | `AvisoRemovidos`, `CarrinhoVazio` | aviso de itens que saíram do cardápio; estado vazio |
| `checkout/` | `Checkout` | escolhe o endereço (o primeiro já vem marcado), cadastra um novo e confirma o pedido |
| | `CardEndereco`, `FormEndereco` | endereço como opção de rádio; formulário com máscara de CEP |
| | `PedidoConfirmado` | "Já estamos caprichando.", com "Acompanhar pedido" e "Voltar ao cardápio" |
| `pedidos/` | `MeusPedidos` | seções "Em andamento" e "Histórico"; atualiza a cada 20 s enquanto houver pedido a caminho |
| | `PedidoEmAndamento` | card com a linha de etapas, pintada só até a etapa atual |
| | `LinhaPedido`, `DetalhesPedido` | item do histórico; itens, endereço e valores |
| | `AcoesPedido` | botão "Cancelar pedido" com confirmação, ou o motivo de não poder cancelar |
| | `statusPedido` | rótulos e cores de cada status, etapas e `BadgeStatus` |
| `admin/` | `PainelPedidos` | página `/admin`: filtros por status, pedidos e vendas do dia, atualização a cada 15 s |
| | `CardPedidoAdmin` | pedido com cliente, itens, endereço, total e o botão do próximo passo |
| | `FormProduto` | cadastro e edição de produto (usado no cardápio) |
| | `ConfirmarExclusao` | confirmação para excluir produto |
| | `PainelCategorias` | criar, renomear e excluir categorias (dentro da janela "Editar categorias") |
| `ui/` | `CampoTexto` | rótulo, campo e mensagem de erro, ligados para acessibilidade |
| | `Modal` | janela com o `<dialog>` nativo: fecha no Esc, no X ou clicando fora |
| | `Interruptor` | botão liga/desliga (`role="switch"`) |
| | `LinkVoltar` | "← Voltar ao ..." |
| | `Icones` | ícones SVG em traço fino |
| | `Mordida` | o símbolo da marca |

### 7.5 Visual (design system)

- **Cores** em `globals.css`, no bloco `@theme`. Cada uma vira classe do Tailwind:

| Token | Hex | Uso |
|---|---|---|
| `marca` | `#e8590c` | laranja: botões, preços, destaques |
| `marca-escura` | `#c2410c` | botão ao passar o mouse |
| `marca-clara` | `#ffe8d9` | chips selecionados e fundos de destaque |
| `creme` | `#fff8f1` | fundo das páginas |
| `tinta` | `#1f1612` | texto principal e aviso escuro |
| `suave` | `#7a6a60` | texto secundário |
| `borda` | `#f0e2d6` | bordas e divisórias |
| `sucesso` | `#2f9e44` | confirmações, interruptor ligado |
| `erro` | `#e03131` | erros, cancelar e excluir |

- **Fontes:** Bricolage Grotesque nos títulos (`font-display`) e Inter no resto (`font-sans`).
- **Padrões visuais:**
  - cards brancos com `rounded-2xl` e borda clara;
  - botões em pílula (`rounded-full`);
  - "eyebrow" (texto pequeno, laranja, maiúsculo) acima dos títulos.
- **Mordida:** círculo laranja com uma mordida, feito com uma máscara SVG. Aparece no logo,
  no ícone da aba (`app/icon.svg`), nos estados vazios, no carregamento e na confirmação.
- **Animação:** o aviso entra com `animate-aviso`, que fica desligada para quem pede
  movimento reduzido.
- **Fotos:** usamos `<img>` e não o `next/image`, porque as fotos podem ser links externos
  cadastrados pelo admin. Se a foto falhar, o card mostra a inicial da categoria.

---

## 8. Fluxos passo a passo

### 8.1 Criar conta

1. `/cadastro`: `FormCadastro` valida nome, e-mail, senha (mínimo 6) e a confirmação.
2. `POST /auth/cadastro`: o schema limpa os dados, o service gera o hash e cria um `cliente`.
   Um e-mail repetido volta como **409**, e o erro aparece embaixo do campo.
3. Em seguida, o site faz o login automaticamente e redireciona para o cardápio.

### 8.2 Login e redirecionamento

1. `FormLogin` chama `login()` do `AuthContext`, que faz `POST /auth/login`.
2. A API compara a senha com o hash e devolve `{ token, usuario }`. Para e-mail
   inexistente ou senha errada, a resposta é a mesma, **401** "E-mail ou senha inválidos".
3. A sessão é salva no `localStorage`, e o `useEffect` do formulário redireciona:
   - para a página que pediu o login (`?voltar=/carrinho`, por exemplo);
   - ou para o cardápio (`/`).

   Um cliente nunca é mandado para `/admin`.

### 8.3 Montar o carrinho

1. O "+" do `CardProduto` chama `adicionar(produto)`, que soma 1, até o máximo de 99,
   e grava no `localStorage`.
2. O `Header` atualiza o número da sacola na hora, e o aviso "Adicionado ao carrinho"
   aparece por 3,5 s.
3. Ao abrir `/carrinho`, `useDadosCarrinho`:
   - busca a **taxa de entrega** (`GET /pedidos/taxa-entrega`);
   - busca o **cardápio atual** e chama `sincronizar`, que atualiza nome, preço e foto
     e remove o que ficou indisponível ou foi excluído (com aviso).
4. Subtotal e total são somados **em centavos**, para não haver erro de arredondamento.

### 8.4 Checkout e criação do pedido

1. `/checkout` lista os endereços do usuário (`GET /enderecos`) e marca o primeiro. Sem
   endereço, o formulário já aparece aberto (`POST /enderecos`).
2. "Confirmar pedido" envia só `{ endereco_id, itens: [{ produto_id, quantidade }] }`.
3. A API (`pedidoService.criar`):
   1. confere se o endereço é **do usuário logado** (senão, 404);
   2. busca os produtos **disponíveis**. Se algum não estiver, responde 400;
   3. lê **nome e preço do banco**;
   4. calcula o subtotal em centavos e soma a `TAXA_ENTREGA`;
   5. numa **transação**, grava o pedido (com a cópia do endereço) e os itens;
   6. devolve o pedido criado.
4. O site esvazia o carrinho e abre `/pedido-confirmado?pedido=<número>`.

### 8.5 Acompanhar e cancelar

- `/pedidos` (`GET /pedidos/meus`):
  - os pedidos `pendente`, `em_preparo` e `saiu_para_entrega` aparecem em cards com a
    linha de etapas;
  - os outros vão para o histórico;
  - enquanto houver pedido em andamento, a lista é recarregada a cada **20 s**.
- **Cancelar:** só aparece em pedido `pendente`. Ao confirmar, o site chama
  `PATCH /pedidos/:id/cancelar`, e a API confere de novo se o pedido é do usuário e se
  ainda está pendente.

### 8.6 Painel do admin (`/admin`)

1. `GET /pedidos` traz todos os pedidos, com itens e cliente. A tela recarrega a cada
   **15 s** e mostra a hora da última atualização.
2. Os filtros (Em andamento, Pendentes...) são aplicados na própria tela. O topo mostra
   quantos pedidos entraram hoje e quanto foi vendido.
3. O botão do card envia o próximo status (`PATCH /pedidos/:id/status`):
   "Começar preparo" → "Saiu para entrega" → "Marcar como entregue".
4. A API só aceita a transição se ela estiver em `TRANSICOES_ADMIN`. A troca usa
   `UPDATE ... WHERE status = <status lido>`. Se o cliente cancelou no mesmo instante,
   a alteração do admin não acontece, e ele recebe **409** pedindo para atualizar.

### 8.7 Gestão do cardápio (admin, na página do cardápio)

- Para o admin, o cardápio carrega `GET /produtos/todos`: os indisponíveis aparecem
  apagados, e as categorias vazias também.
- **Interruptor de disponível:** `PUT /produtos/:id { ativo }`.
- **Editar / + Novo produto:** `FormProduto` dentro do `Modal`, com
  `PUT /produtos/:id` ou `POST /produtos`.
- **Excluir:** `ConfirmarExclusao` envia `DELETE /produtos/:id`. Os itens de pedidos antigos
  mantêm nome e preço, e só o `produto_id` vira `NULL`.
- **Editar categorias:** `PainelCategorias` cria, renomeia ou exclui. Excluir uma
  categoria com produtos volta com **409**, e o botão já aparece desabilitado nesse caso.
- **Para o cliente:** nada disso aparece. Mesmo chamando a API direto, ele recebe **403**.

### 8.8 Fotos dos produtos

1. Coloque o arquivo em `front-bocatto/public/images/produtos/`.
2. No cardápio, como admin, clique em "Editar" e preencha **Foto** com
   `/images/produtos/nome-do-arquivo.jpg`. Também funciona por SQL, com
   `UPDATE produtos SET imagem_url = ...`.
3. O `CardProduto` usa esse valor no `<img src>`.

---

## 9. Regras de negócio

| Regra | Onde é garantida |
|---|---|
| Conta nova é sempre `cliente` | `authService.cadastrar` |
| Cliente e admin podem fazer pedidos e ter endereços; cada um só vê os próprios | rotas com `exigirPerfil('cliente','admin')` + filtros por `req.usuario.id` |
| Gestão (todos os pedidos, produtos, categorias) é só do admin | rotas com `exigirPerfil('admin')` |
| Preço e total vêm do banco, nunca do navegador | `pedidoService.criar` |
| Taxa de entrega fixa (`TAXA_ENTREGA`, R$ 5,00) | `.env` + `pedidoService` |
| `total = subtotal + taxa_entrega` | service + `CHECK` no banco |
| Pedido: de 1 a 50 itens, quantidade de 1 a 99, sem produto repetido | `pedidoSchema` + `UNIQUE` no banco |
| Só produtos disponíveis entram em pedido | `pedidoService.criar` |
| Fluxo: pendente → em_preparo → saiu_para_entrega → entregue | `TRANSICOES_ADMIN` |
| Admin cancela em `pendente` ou `em_preparo`; o dono cancela só em `pendente` | `pedidoService` |
| Categoria com produtos não pode ser excluída | `categoriaController` + FK RESTRICT |
| Usuário com pedidos não pode ser apagado | FK RESTRICT |
| Excluir produto não apaga o histórico | cópias no item + FK SET NULL |
| E-mail único, guardado em minúsculas | schema + `UNIQUE` |

---

## 10. Segurança

| Ponto | Como foi feito |
|---|---|
| Senhas | só o **hash bcrypt** é guardado; as consultas nunca devolvem o hash |
| Descobrir e-mails pelo login | mesma mensagem e tempo de resposta parecido para "e-mail não existe" e "senha errada" |
| Token | JWT assinado com `JWT_SECRET` (mínimo de 32 caracteres), algoritmo fixo HS256, validade de 8 h |
| Permissão | conferida **na API** a cada requisição. O perfil é lido **do banco**, não do token, então rebaixar ou desativar uma conta vale na hora |
| Acesso a dados de outros | endereços e pedidos são sempre filtrados pelo dono; trocar o id na URL leva a 404 |
| Dados de entrada | todo corpo passa por um schema Zod; campos extras são descartados |
| Valores | calculados no servidor; o navegador não decide preço |
| Redirecionamento após login | `?voltar=` aceita só caminhos internos (`/...`, nunca `//site.com`) |
| CORS | só o front de `CORS_ORIGINS` pode chamar a API pelo navegador |
| Segredos | `.env` fora do Git; `.env.example` só com valores de exemplo |
| Erros | detalhes técnicos só aparecem fora de produção |

A senha `123456` das contas de teste existe **só para desenvolvimento**.

---

## 11. Configuração e execução

### 11.1 Portas

| Serviço | Porta |
|---|---|
| Site | **4100** (`next dev -p 4100`) |
| API | **4444** (`PORT`) |
| PostgreSQL | **5432** |

### 11.2 Variáveis de ambiente

**API (`api-bocatto/.env`):**

| Variável | Exemplo | Obrigatória |
|---|---|---|
| `POSTGRES_HOST` | `localhost` | não (padrão `localhost`) |
| `POSTGRES_PORT` | `5432` | não (padrão `5432`) |
| `POSTGRES_DATABASE` | `db-bocatto` | sim |
| `POSTGRES_USER` | `postgres` | sim |
| `POSTGRES_PASSWORD` | (senha do PostgreSQL) | sim |
| `JWT_SECRET` | (chave gerada, mínimo de 32 caracteres) | sim |
| `JWT_EXPIRES_IN` | `8h` | não |
| `TAXA_ENTREGA` | `5.00` | não (padrão 5) |
| `CORS_ORIGINS` | `http://localhost:4100` | não |
| `PORT` | `4444` | não |
| `SEED_SENHA` | `123456` | só para o seed |

**Site (`front-bocatto/.env.local`, opcional):** `NEXT_PUBLIC_API_URL=http://localhost:4444`.

### 11.3 Comandos

| Pasta | Comando | Para quê |
|---|---|---|
| `api-bocatto/` | `npm ci` | instalar as dependências exatas do `package-lock.json` |
| `api-bocatto/` | `npm run db:migrate` | criar ou atualizar a estrutura do banco |
| `api-bocatto/` | `npm run db:migrate:status` | ver quais migrations foram aplicadas |
| `api-bocatto/` | `npm run db:seed` | criar os dados de demonstração |
| `api-bocatto/` | `npm run dev` | rodar a API com reinício automático |
| `front-bocatto/` | `npm ci` | instalar as dependências |
| `front-bocatto/` | `npm run dev` | rodar o site em desenvolvimento |
| `front-bocatto/` | `npm run build` + `npm start` | versão otimizada |
| `front-bocatto/` | `npm run lint` | conferir o padrão do código |

### 11.4 Contas de teste

| E-mail | Senha | Perfil |
|---|---|---|
| `admin@bocatto.com` | `123456` | admin |
| `cliente@bocatto.com` | `123456` | cliente (2 endereços, pedidos de exemplo) |

---

## 12. Convenções de código

- **Português** em nomes, mensagens e comentários (`listarProdutos`, `aoSalvar`, `ehAdmin`).
- **Comentários explicam o porquê**, não o óbvio. Exemplo: "soma em centavos: somar
  float acumula erro".
- **Dinheiro:** `DECIMAL` no banco, texto na API (`"49.90"`), contas **em centavos
  inteiros** e `formatarMoeda` só na hora de exibir.
- **Datas:** `criado_em` e `atualizado_em`, com fuso horário.
- **Imports com `@/`** no site (`@/components/...`), configurado em `jsconfig.json`.
- **Componentes:** um por arquivo, em PascalCase. Props de evento começam com `ao...`
  (`aoSalvar`, `aoFechar`).
- **Estados de tela:** toda tela que busca dados trata carregando (esqueleto), erro
  ("Tentar de novo") e vazio.
- **API:** rota → middlewares → controller → service. Erros esperados são lançados com
  `AppError(código, mensagem)`.
- **Banco:** toda mudança de estrutura entra por **migration**, uma por arquivo, e também
  no `02_create_bocatto.sql`.
- **Commits** no padrão *Conventional Commits*: `feat:`, `fix:`, `docs:`, `chore:`, `style:`.

---

## 13. Como estender o projeto

### Adicionar uma foto a um produto
Veja a [seção 8.8](#88-fotos-dos-produtos).

### Criar uma nova página
1. Crie `front-bocatto/src/app/(site)/nome-da-pagina/page.jsx`. Ela já herda o login e o header.
2. Coloque a tela em um componente em `src/components/<assunto>/`.
3. Se for só para admin, envolva o conteúdo com `<AreaProtegida perfil="admin">`,
   **e** proteja as rotas da API usadas por ela com `exigirPerfil('admin')`.

### Criar uma nova rota na API
1. Schema de validação em `src/utils/<recurso>Schema.js` (se receber corpo).
2. Função no controller (e no service, se houver regra de negócio).
3. Linha na `src/routes/<recurso>Route.js` com os middlewares de acesso.
4. Função no `front-bocatto/src/services/` para o site usar.

### Adicionar uma coluna no banco
1. `npm run migration:nova nome-da-mudanca` (em `api-bocatto/`).
2. Escreva o `up` e o `down` da migration e rode `npm run db:migrate`.
3. Adicione o campo no model e nos schemas.
4. Repita a mudança no `db-bocatto/sql/02_create_bocatto.sql`, na estrutura e na lista
   do `SequelizeMeta`.

### Transformar alguém em admin
```sql
UPDATE usuarios SET perfil = 'admin' WHERE email = 'pessoa@email.com';
```
Vale na próxima requisição, porque o perfil é lido do banco.

---

## 14. Histórico do desenvolvimento

| Commit | Etapa |
|---|---|
| `chore: estrutura inicial do Bocatto` | base do projeto |
| `refactor: reorganiza o projeto em api-bocatto, front-bocatto e db-bocatto` | separação em três partes |
| `feat: adapta o Bocatto para restaurante único` | modelo de um só restaurante |
| `feat: cardápio, meus pedidos, login e banco PostgreSQL local` | primeiras telas do Figma e banco local |
| `feat: login obrigatório, cadastro, carrinho, checkout e scripts SQL do banco` | fluxo de compra completo |
| `feat: painel do admin com pedidos e gerenciamento do cardápio` | área administrativa |
| `feat: fotos dos hambúrgueres no cardápio` | imagens em `public/` |
| `feat: melhorias na área do cliente` | "Todos", avisos, setas de voltar, pedido confirmado |
| `feat: excluir produto do cardápio pelo painel do admin` | exclusão sem perder o histórico |
| `chore: remove Docker e arquivos sem uso` / `docs: README` | limpeza e documentação |
| `feat: mesmas páginas para cliente e admin, com gestão no cardápio` | estrutura única `(site)` |
| `feat: ícone da mordida na aba do navegador` | favicon |

---

## 15. Limitações e próximos passos

- **Testes automatizados:** ainda não existem. Sugestão: `node:test` + `supertest` para a
  API e Playwright para as telas.
- **Endereços:** a API já edita e exclui (`PUT`/`DELETE /enderecos/:id`), mas o site só cadastra.
- **Pagamento:** o sistema ainda não trata a forma de pagamento.
- **Fotos:** hoje entram como link ou arquivo em `public/`; falta o upload pelo site.
- **Segurança em produção:**
  - limitar tentativas de login;
  - cabeçalhos de segurança (helmet);
  - token em cookie `httpOnly`.
- **Escala:** a lista de pedidos do admin não tem paginação. A atualização é feita por
  repetição (15 s e 20 s), e poderia ser em tempo real (WebSocket ou SSE).
- **Gestão de usuários:** promover ou desativar contas é feito pelo banco, e não há tela
  para isso.

---

## 16. Glossário

| Termo | Significado |
|---|---|
| **API REST** | serviço que responde a URLs com dados (JSON), usando os métodos HTTP GET, POST, PUT, PATCH e DELETE |
| **App Router** | sistema de rotas do Next.js baseado em pastas dentro de `src/app` |
| **bcrypt / hash** | transformação de mão única da senha; não dá para voltar à senha original |
| **CHECK / UNIQUE / FK** | regras do banco: condição obrigatória, valor sem repetição, ligação entre tabelas |
| **Context (React)** | forma de compartilhar estado entre componentes sem passar props manualmente |
| **CORS** | regra do navegador que define quais sites podem chamar a API |
| **Interceptor (axios)** | função que roda antes de cada requisição ou depois de cada resposta |
| **JWT** | token assinado que identifica o usuário logado |
| **localStorage** | espaço do navegador para guardar dados que sobrevivem a recarregar a página |
| **Middleware** | função que roda antes do controller (ex.: conferir login) |
| **Migration** | arquivo que aplica uma mudança na estrutura do banco, em ordem |
| **ORM** | biblioteca que permite usar o banco com objetos em vez de SQL puro (Sequelize) |
| **Perfil / papel (role)** | tipo da conta (`cliente` ou `admin`) que define as permissões |
| **Seeder** | arquivo que insere dados iniciais no banco |
| **Transação** | grupo de operações no banco que acontece por inteiro ou não acontece |
| **Zod / schema** | descrição do formato esperado de um dado, usada para validar |
| **401 / 403 / 404 / 409** | sem login / sem permissão / não encontrado / conflito |
