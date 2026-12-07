-- 01_drop_bocatto.sql
-- Apaga todas as tabelas do Bocatto, com todos os dados, do banco db-bocatto.
-- O banco continua existindo, só fica vazio. Depois é só rodar o 02_create_bocatto.sql.
-- No DataGrip: conecta no db-bocatto e executa o script inteiro (Ctrl+Shift+F10).

BEGIN;

-- Trava: se não estiver conectado no db-bocatto, para aqui e não apaga nada.
DO $$
BEGIN
  IF current_database() <> 'db-bocatto' THEN
    RAISE EXCEPTION 'Conectado no banco "%". Este script só pode rodar no db-bocatto.', current_database();
  END IF;
END
$$;

-- O CASCADE apaga junto as FKs, os índices e as sequências dos ids.
DROP TABLE IF EXISTS
  pedido_itens,
  pedidos,
  enderecos,
  produtos,
  categorias,
  usuarios,
  "SequelizeMeta",
  "SequelizeData"
CASCADE;

COMMIT;
