Bocatto - como configurar o banco e rodar o projeto
===================================================

Passo a passo para rodar o Bocatto em qualquer computador com PostgreSQL. A explicação de como o projeto funciona está no DOCUMENTACAO_TECNICA.md, aqui nesta pasta.

Endereços:

- site: http://localhost:4100
- API: http://localhost:4444
- banco: localhost:5432, banco db-bocatto

A estrutura do banco é criada pelas migrations (pasta api-bocatto/migrations). Também dá para recriar tudo pelo DataGrip com os scripts da pasta db-bocatto/sql (explicado no final).


O que precisa ter instalado
---------------------------

- PostgreSQL 16 (confere com psql --version)
- Node.js 20 ou mais novo (confere com node -v)
- npm, que já vem com o Node

Para instalar o PostgreSQL:

- Ubuntu ou WSL: sudo apt install postgresql
- Windows: instalador do site oficial (postgresql.org/download/windows)
- macOS: brew install postgresql@16

Para saber se o PostgreSQL está rodando: pg_isready -h localhost -p 5432. Tem que aparecer "accepting connections".


Criar o banco (só na primeira vez)
----------------------------------

O projeto usa o usuário postgres. Só precisa criar o banco:

```
sudo -u postgres psql -c 'CREATE DATABASE "db-bocatto" ENCODING '"'"'UTF8'"'"' TEMPLATE template0;'
```

No Windows ou macOS:

```
psql -U postgres -c "CREATE DATABASE \"db-bocatto\" ENCODING 'UTF8' TEMPLATE template0;"
```

O nome tem hífen, por isso precisa das aspas duplas no SQL. Não crie tabela na mão, as migrations fazem isso.

O usuário postgres precisa ter senha, porque a API conecta por localhost com senha. Cuidado ao trocar essa senha: os outros projetos que usam o postgres param de funcionar até você atualizar o .env deles.

Para testar se conecta (vai pedir a senha):

```
psql -h localhost -p 5432 -U postgres -d db-bocatto -c "select current_database(), current_user;"
```


Arquivo .env da API
-------------------

```
cd api-bocatto
cp .env.example .env
```

Depois abra o .env e preencha:

- POSTGRES_HOST: localhost
- POSTGRES_PORT: 5432
- POSTGRES_DATABASE: db-bocatto
- POSTGRES_USER: postgres
- POSTGRES_PASSWORD: a senha do postgres
- JWT_SECRET: uma chave com pelo menos 32 caracteres (comando para gerar logo abaixo)
- SEED_SENHA: senha das contas de teste (123456)
- PORT: 4444
- CORS_ORIGINS: http://localhost:4100

Para gerar o JWT_SECRET:

```
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Se faltar alguma variável ou ela estiver errada, a API não sobe e mostra qual é o problema.

O .env nunca vai para o Git. Só o .env.example, que não tem senha de verdade.

O site não precisa de .env. Ele já procura a API em http://localhost:4444. Só se a API estiver em outro endereço, copie o front-bocatto/.env.example para .env.local e mude ali.


Instalar as dependências
------------------------

```
cd api-bocatto && npm ci
cd ../front-bocatto && npm ci
```

O npm ci instala exatamente as versões do package-lock.json, então fica igual em qualquer computador.


Criar as tabelas (migrations)
-----------------------------

Dentro de api-bocatto:

```
npm run db:migrate:status
npm run db:migrate
```

O primeiro mostra quais migrations já rodaram ("up") e quais faltam ("down"). O segundo roda as que faltam, em ordem. Rodar de novo não recria nada, só aplica o que ainda falta.

Tabelas criadas:

- usuarios: e-mail único e perfil cliente ou admin
- categorias: nome único
- produtos: ligados a uma categoria, com preço maior que zero
- enderecos: ligados ao usuário (apagar o usuário apaga os endereços)
- pedidos: ligados ao usuário, com status e total = subtotal + taxa
- pedido_itens: ligados ao pedido e ao produto (excluir o produto não apaga o item)

Cuidado com o npm run db:migrate:undo: ele desfaz a última migration e pode apagar uma tabela com dados.


Colocar os dados de teste (seeders)
-----------------------------------

```
npm run db:seed
```

Isso cria:

- admin@bocatto.com (admin)
- cliente@bocatto.com (cliente), com os endereços Casa e Trabalho e 3 pedidos de exemplo
- 4 categorias e 10 produtos do cardápio, todos com foto

As duas contas usam a senha 123456, que vem do SEED_SENHA do .env. É senha só para testar.

Rodar o db:seed de novo não duplica os dados. Para tirar os dados de teste: npm run db:seed:undo (isso apaga também os pedidos dessas contas).


Rodar o projeto
---------------

Com dois terminais:

```
cd api-bocatto
npm run dev

cd front-bocatto
npm run dev
```

A API tem que mostrar "Conectado ao banco de dados." e "API do Bocatto rodando em http://localhost:4444". Depois é só abrir http://localhost:4100.


Conferir se está tudo funcionando
---------------------------------

- banco ligado: pg_isready -h localhost -p 5432 mostra "accepting connections"
- migrations: npm run db:migrate:status mostra tudo como "up"
- tabelas: psql -h localhost -U postgres -d db-bocatto -c '\dt' mostra 8 tabelas (as 6 do sistema e as 2 do Sequelize)
- API e banco: abrir http://localhost:4444/health tem que mostrar {"status":"ok","banco":"ok"}
- cardápio pela API: http://localhost:4444/produtos mostra a lista de produtos
- site: http://localhost:4100 abre o login

Se o /health responder 503, a API está no ar mas não acha o banco. Confira as variáveis POSTGRES_ do .env.

Se o site mostrar "Ops, a cozinha não respondeu", veja se a API está rodando e se o CORS_ORIGINS tem http://localhost:4100.


Backup e restauração
--------------------

Fazer backup de tudo (estrutura e dados):

```
pg_dump -h localhost -U postgres -d db-bocatto -Fc -f bocatto_$(date +%F).dump
```

O arquivo .dump tem dados de verdade (e-mails e hashes de senha), então não coloque no Git.

Restaurar em um banco novo e vazio:

```
sudo -u postgres psql -c 'CREATE DATABASE "db-bocatto" ENCODING '"'"'UTF8'"'"' TEMPLATE template0;'
pg_restore -h localhost -U postgres -d db-bocatto --no-owner --no-privileges bocatto_AAAA-MM-DD.dump
```

Restaurar em cima de um banco que já tem as tabelas dá erro de "já existe". Para substituir um banco, primeiro faça backup dele, porque apagar não tem volta.

Só a estrutura, sem dados:

```
pg_dump -h localhost -U postgres -d db-bocatto --schema-only --no-owner --no-privileges -f bocatto_schema.sql
```


Recriar o banco pelo DataGrip
-----------------------------

Na pasta db-bocatto/sql tem dois scripts:

- 01_drop_bocatto.sql: apaga todas as tabelas e todos os dados do Bocatto (o banco continua existindo, só fica vazio)
- 02_create_bocatto.sql: cria tudo de novo, igual às migrations, já com os dados de teste

O 02 cria as contas admin@bocatto.com e cliente@bocatto.com (senha 123456), os 2 endereços e os 3 pedidos do cliente, 4 categorias e 10 produtos com foto.

Como rodar:

- no DataGrip, abra um console na conexão do PostgreSQL com o banco db-bocatto selecionado
- abra o 01_drop_bocatto.sql e execute o script inteiro
- abra o 02_create_bocatto.sql e execute o script inteiro
- se a API estiver rodando, reinicie

Os dois scripts:

- só rodam se estiverem conectados no db-bocatto (em outro banco, param na hora sem mexer em nada)
- rodam numa transação, então se der erro no meio nada é aplicado
- já marcam as migrations e os seeders como rodados, então o db:migrate e o db:seed depois não duplicam nada

Toda migration nova precisa ser repetida no 02_create_bocatto.sql, na parte da estrutura e na lista do SequelizeMeta.
