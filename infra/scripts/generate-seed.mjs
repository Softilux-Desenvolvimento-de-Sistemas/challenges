// =============================================================================
// Gera infra/initdb/02-seed.sql a partir dos JSON de challenge-frontend-002/mocks/.
//
// USO INTERNO (mantenedores do repositório). Quem está fazendo um desafio não
// precisa rodar isto: o SQL já está commitado e o container o executa sozinho.
//
//   node infra/scripts/generate-seed.mjs
//
// Rode sempre que os JSON dos mocks mudarem, e commite o SQL gerado junto — é o
// que mantém os três desafios rodando com exatamente o mesmo dado.
// =============================================================================
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const MOCKS = join(root, 'challenge-frontend-002', 'mocks');
const OUT = join(root, 'infra', 'initdb', '02-seed.sql');

const read = (f) => JSON.parse(readFileSync(join(MOCKS, f), 'utf8'));
const customers = read('customers.json');
const technicians = read('technicians.json');
const orders = read('service-orders.json');

// Escapa aspa simples para o Postgres: d'água -> d''água.
const q = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const bool = (v) => (v ? 'true' : 'false');
const specialties = (list) => `ARRAY[${list.map(q).join(', ')}]::technician_specialty[]`;

const out = [];

out.push(`-- =============================================================================
-- Desafios Softilux — seed
--
-- GERADO por infra/scripts/generate-seed.mjs a partir dos JSON de
-- challenge-frontend-002/mocks/. Não edite à mão: rode o script.
--
-- Roda automaticamente junto com o 01-schema.sql na primeira subida do
-- container. O initdb só executa com o volume vazio — para recomeçar do zero:
-- docker compose down -v && docker compose up -d
-- =============================================================================

BEGIN;
`);

out.push('-- 8 clientes. cus_08 está inativo de propósito (R2).');
out.push('INSERT INTO customers (id, name, document, email, phone, city, state, active, created_at) VALUES');
out.push(
  customers
    .map(
      (c) =>
        `  (${q(c.id)}, ${q(c.name)}, ${q(c.document)}, ${q(c.email)}, ${q(c.phone)}, ${q(c.city)}, ${q(c.state)}, ${bool(c.active)}, ${q(c.createdAt)})`
    )
    .join(',\n') + ';\n'
);

out.push('-- 6 técnicos. tec_06 está inativo de propósito (R7).');
out.push('INSERT INTO technicians (id, name, email, specialties, active) VALUES');
out.push(
  technicians
    .map(
      (t) =>
        `  (${q(t.id)}, ${q(t.name)}, ${q(t.email)}, ${specialties(t.specialties)}, ${bool(t.active)})`
    )
    .join(',\n') + ';\n'
);

out.push('-- 20 ordens de serviço, com a distribuição de status descrita no contrato.');
out.push(
  'INSERT INTO service_orders (id, code, customer_id, technician_id, title, description, priority, status, opened_at, scheduled_for, closed_at, total_in_cents) VALUES'
);
out.push(
  orders
    .map(
      (o) =>
        `  (${q(o.id)}, ${q(o.code)}, ${q(o.customerId)}, ${q(o.technicianId)}, ${q(o.title)}, ${q(o.description)}, ${q(o.priority)}, ${q(o.status)}, ${q(o.openedAt)}, ${q(o.scheduledFor)}, ${q(o.closedAt)}, ${o.totalInCents})`
    )
    .join(',\n') + ';\n'
);

const items = orders.flatMap((o) =>
  o.items.map(
    (it, i) =>
      `  (${q(o.id)}, ${i + 1}, ${q(it.description)}, ${it.quantity}, ${it.unitPriceInCents})`
  )
);

out.push(`-- Itens das OS. OS sem item existe de propósito — R4 diz que ela não pode ir
-- para done, e é caso de teste.`);
out.push(
  'INSERT INTO service_order_items (service_order_id, position, description, quantity, unit_price_in_cents) VALUES'
);
out.push(items.join(',\n') + ';\n');

out.push(`-- -----------------------------------------------------------------------------
-- Conferência do próprio seed.
--
-- Se qualquer uma destas falhar, o container NÃO sobe — e é melhor assim: você
-- descobre agora, e não depois de uma hora depurando um total errado que veio
-- do dado inicial. As três checagens são as invariantes do contrato.
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  divergentes integer;
BEGIN
  IF (SELECT count(*) FROM customers)      <> ${customers.length} THEN RAISE EXCEPTION 'seed: esperado ${customers.length} clientes'; END IF;
  IF (SELECT count(*) FROM technicians)    <> ${technicians.length} THEN RAISE EXCEPTION 'seed: esperado ${technicians.length} técnicos'; END IF;
  IF (SELECT count(*) FROM service_orders) <> ${orders.length} THEN RAISE EXCEPTION 'seed: esperado ${orders.length} OS'; END IF;

  -- totalInCents === soma de (quantity * unit_price_in_cents), sempre.
  SELECT count(*) INTO divergentes
  FROM service_orders o
  LEFT JOIN (
    SELECT service_order_id, sum(quantity * unit_price_in_cents) AS total
    FROM service_order_items
    GROUP BY service_order_id
  ) i ON i.service_order_id = o.id
  WHERE o.total_in_cents <> coalesce(i.total, 0);

  IF divergentes > 0 THEN
    RAISE EXCEPTION 'seed: % OS com total divergente da soma dos itens', divergentes;
  END IF;
END $$;

COMMIT;`);

writeFileSync(OUT, out.join('\n') + '\n');
console.log(
  `02-seed.sql gerado: ${customers.length} clientes, ${technicians.length} técnicos, ${orders.length} OS, ${items.length} itens`
);
