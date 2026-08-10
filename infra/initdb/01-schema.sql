-- =============================================================================
-- Desafios Softilux — schema
--
-- Usado pelo challenge-backend-001 e pelo challenge-fullstack-003.
--
-- Este arquivo roda automaticamente na PRIMEIRA vez que o container do Postgres
-- sobe (via /docker-entrypoint-initdb.d). Você não precisa executá-lo à mão.
--
-- O schema é dado de propósito: modelar tabela não é o que o desafio avalia.
-- Se você quiser mudar algo aqui, pode — mas escreva no README o que mudou e
-- por quê. Mudança silenciosa em contrato é exatamente o que estamos olhando.
--
-- As referências `R1`..`R9` apontam para as regras de negócio do contrato:
-- ../../CONTRATO.md#regras-de-negócio
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tipos
--
-- Enum em vez de `text` + CHECK porque o conjunto de valores é fechado e faz
-- parte do contrato com o front. O custo: adicionar valor a um enum é DDL, não
-- INSERT — aceitável aqui, já que o ciclo de vida da OS não muda.
-- -----------------------------------------------------------------------------
CREATE TYPE service_order_status AS ENUM (
  'draft',
  'open',
  'in_progress',
  'blocked',
  'done',
  'cancelled'
);

CREATE TYPE service_order_priority AS ENUM ('low', 'medium', 'high', 'urgent');

CREATE TYPE technician_specialty AS ENUM (
  'electrical',
  'hydraulic',
  'refrigeration',
  'network',
  'automation'
);

-- -----------------------------------------------------------------------------
-- customers
--
-- O id é `text`, não `uuid` nem `serial`: os IDs dos mocks (`cus_01`) são parte
-- do contrato e os critérios de aceite fazem referência a eles.
-- -----------------------------------------------------------------------------
CREATE TABLE customers (
  id         text        PRIMARY KEY,
  name       text        NOT NULL,
  document   text        NOT NULL UNIQUE,          -- CNPJ formatado, como vem no mock
  email      text        NOT NULL,
  phone      text        NOT NULL,
  city       text        NOT NULL,
  state      char(2)     NOT NULL,                 -- UF
  active     boolean     NOT NULL DEFAULT true,    -- R2: cliente inativo não recebe OS nova
  created_at timestamptz NOT NULL
);

-- -----------------------------------------------------------------------------
-- technicians
--
-- `specialties` é um array de enum. Alternativa seria uma tabela de ligação
-- technician_specialties — mais normalizada, e ninguém consulta especialidade
-- isoladamente neste domínio. Ficou array pela simplicidade.
-- -----------------------------------------------------------------------------
CREATE TABLE technicians (
  id          text                   PRIMARY KEY,
  name        text                   NOT NULL,
  email       text                   NOT NULL UNIQUE,
  specialties technician_specialty[] NOT NULL DEFAULT '{}',
  active      boolean                NOT NULL DEFAULT true  -- R7: inativo não pode ser atribuído
);

-- -----------------------------------------------------------------------------
-- service_orders
-- -----------------------------------------------------------------------------
CREATE TABLE service_orders (
  id             text                  PRIMARY KEY,
  -- R8: `code` é único e gerado pelo servidor. O cliente nunca envia.
  code           text                  NOT NULL UNIQUE,
  customer_id    text                  NOT NULL REFERENCES customers(id),
  -- null enquanto não atribuída. R3: sem técnico não entra em in_progress.
  technician_id  text                  REFERENCES technicians(id),
  title          text                  NOT NULL,
  description    text                  NOT NULL,
  priority       service_order_priority NOT NULL,
  status         service_order_status   NOT NULL DEFAULT 'draft',
  opened_at      timestamptz           NOT NULL,
  scheduled_for  timestamptz,
  closed_at      timestamptz,
  -- Total DERIVADO, materializado aqui para a listagem não somar item a cada
  -- linha. Não existe trigger recalculando de propósito: recalcular ao
  -- adicionar item é responsabilidade da sua API — e é um dos testes pedidos.
  total_in_cents integer               NOT NULL DEFAULT 0 CHECK (total_in_cents >= 0),

  -- R5: em status terminal, closed_at é preenchido; em qualquer outro, é null.
  -- Se esta constraint estourar durante o desenvolvimento, o bug está no seu
  -- domínio, não aqui. Prefira descobrir isso agora do que com dado sujo em
  -- produção. Se decidir removê-la, diga no README por quê.
  CONSTRAINT service_orders_closed_at_matches_status CHECK (
    (status IN ('done', 'cancelled')) = (closed_at IS NOT NULL)
  )
);

-- A listagem filtra por status e ordena/pagina; a busca é por code e title.
CREATE INDEX service_orders_status_idx      ON service_orders (status);
CREATE INDEX service_orders_customer_id_idx ON service_orders (customer_id);
CREATE INDEX service_orders_opened_at_idx   ON service_orders (opened_at DESC);

-- -----------------------------------------------------------------------------
-- service_order_items
--
-- Item não tem id de negócio no contrato dos mocks — a identidade é interna.
-- `position` preserva a ordem em que os itens foram adicionados, para a tela
-- não reordenar sozinha entre dois carregamentos.
--
-- ON DELETE CASCADE existe pela integridade da tabela, não porque o desafio
-- peça remoção: apagar OS não está no escopo.
-- -----------------------------------------------------------------------------
CREATE TABLE service_order_items (
  id                  bigint  GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  service_order_id    text    NOT NULL REFERENCES service_orders(id) ON DELETE CASCADE,
  position            integer NOT NULL,
  description         text    NOT NULL,
  -- R9: quantity >= 1 e unit_price_in_cents >= 0, ambos inteiros.
  quantity            integer NOT NULL CHECK (quantity >= 1),
  unit_price_in_cents integer NOT NULL CHECK (unit_price_in_cents >= 0),

  UNIQUE (service_order_id, position)
);

CREATE INDEX service_order_items_service_order_id_idx
  ON service_order_items (service_order_id);
