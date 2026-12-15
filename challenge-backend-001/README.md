# challenge-backend-001 — API de Ordens de Serviço

[![Regras gerais](https://img.shields.io/badge/📋_Regras_gerais-555?style=flat-square)](../docs/como-funciona.md)
[![Contrato de dados](https://img.shields.io/badge/🗂_Contrato_de_dados-555?style=flat-square)](../CONTRATO.md)
[![Ambiente de desenvolvimento](https://img.shields.io/badge/🐳_Ambiente_e_Docker-555?style=flat-square)](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/onboarding/dev-environment.md)

> Leia primeiro as [regras gerais](../docs/como-funciona.md) e o [contrato de dados](../CONTRATO.md). Aqui está só o que é específico deste desafio.

**Foco:** API REST · Swagger · Testes com Vitest
**Stack obrigatória:** NestJS · TypeScript `strict` · Postgres no Docker
**Tempo de referência:** 6 a 10 horas. Se estourar muito, corte escopo e escreva o que cortou.

---

## O que você entrega

A empresa de manutenção descrita no [contrato](../CONTRATO.md) controla ordens de serviço numa planilha compartilhada. Já perderam prazo por OS que ninguém viu e já cobraram valor errado por total somado à mão.

Você entrega a API que substitui a planilha: alguém clona o seu fork, sobe o banco e a API seguindo o seu README e consegue listar, filtrar, criar e movimentar ordens de serviço — com as regras do negócio sendo respeitadas de verdade, e com o `/docs` bom o suficiente para usar a API sem falar com você.

Os dados moram no Postgres que já vem pronto em [`infra/`](../infra) — não em memória, não em arquivo.

---

## O caminho, em ordem

### Passo 1 — Deixe a máquina pronta e suba o banco

Node e Docker instalados, seguindo o handbook: **[Ambiente de desenvolvimento](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/onboarding/dev-environment.md)** ([Windows + WSL2](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/onboarding/dev-environment.md#8-docker) · [macOS](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/onboarding/dev-environment.md#5-docker)). É o mesmo ambiente que a gente usa no dia a dia.

```bash
cd infra                   # na raiz do repositório
docker compose up -d       # sobe o Postgres já com dado dentro
docker compose ps          # espere aparecer healthy
```

```
DATABASE_URL=postgresql://softilux:softilux@localhost:5432/service_orders
```

**Isto a gente dá pronto para você:** o [`docker-compose.yml`](../infra/docker-compose.yml) comentado, o schema e o seed com os 34 registros do contrato e os IDs originais ([`infra/initdb/`](../infra/initdb)). Não precisa escrever migration nem seed — as tabelas são `customers`, `technicians`, `service_orders` e `service_order_items` (esta última com `id` próprio, que é o `:itemId` da sua rota de remover item).

> [!IMPORTANT]
> O banco é `snake_case` (`total_in_cents`) e os itens ficam em tabela separada; o [contrato](../CONTRATO.md) é `camelCase` com `items` dentro da OS. **A resposta da sua API segue o contrato, não a forma da tabela.** Essa tradução é sua.

O schema tem constraints que repetem regras do contrato. São rede de segurança, não a sua validação: se uma estourar em runtime, virou erro de driver e o cliente leva um `500`. A regra tem que ser checada no seu domínio **antes** de chegar no banco.

**O que continua sendo sua decisão:** driver ou ORM (Prisma, Drizzle, TypeORM, `pg` puro…), como mapear tabela para o domínio, onde ficam os repositórios e como isolar o banco nos testes. Isso vai na tabela de justificativas do seu README.

Para recomeçar do zero: `docker compose down -v && docker compose up -d`. Se a porta `5432` já estiver ocupada, troque o lado de fora no compose (`"5434:5432"`) e ajuste a URL.

### Passo 2 — Construa os endpoints

**Ordens de serviço:**

| Método | Rota | O que faz |
|---|---|---|
| `GET` | `/service-orders` | Lista com paginação, filtros e ordenação |
| `GET` | `/service-orders/:id` | Detalhe, com cliente e técnico resolvidos |
| `POST` | `/service-orders` | Cria (nasce em `draft`) |
| `PATCH` | `/service-orders/:id` | Atualiza campos editáveis |
| `PATCH` | `/service-orders/:id/status` | Executa uma transição de status |
| `PATCH` | `/service-orders/:id/technician` | Atribui ou desatribui técnico |
| `POST` | `/service-orders/:id/items` | Adiciona item |
| `DELETE` | `/service-orders/:id/items/:itemId` | Remove item |

**Apoio:** `GET /customers` (com filtro por `active`) e `GET /technicians` (com filtro por `active` e por `specialty`).

Na listagem, `GET /service-orders` aceita:

| Query param | Comportamento |
|---|---|
| `page`, `pageSize` | Paginação. Defina os defaults e o teto, e documente. |
| `status`, `priority` | Filtram por um ou mais valores |
| `technicianId` | Filtra por técnico — e precisa ter como buscar as **não atribuídas** |
| `search` | Busca em `code` e `title`, sem diferenciar maiúsculas |
| `sort` | Por `openedAt` e por `priority`, asc e desc |

A resposta traz os dados e os metadados da paginação. O formato é seu — só seja consistente entre os endpoints.

> [!TIP]
> Ordenar por `priority` não é ordenar string em ordem alfabética. `urgent` vem antes de `high`, que vem antes de `medium`. Em ordem alfabética sai `high`, `low`, `medium`, `urgent` — e ninguém acha isso útil.

### Passo 3 — Implemente as regras e o tratamento de erro

As nove regras `R1`–`R9` do [contrato](../CONTRATO.md#regras-de-negócio) são o coração do desafio. Todas.

Regra de negócio violada é **`409` ou `422`**, com mensagem que diz o que aconteceu e o que era esperado. Não é `500`, não é `400` com "Bad Request":

```jsonc
// Ruim
{ "statusCode": 500, "message": "Internal server error" }

// Bom
{
  "statusCode": 409,
  "error": "INVALID_STATUS_TRANSITION",
  "message": "Não é possível mudar de 'done' para 'in_progress'.",
  "details": { "from": "done", "to": "in_progress", "allowed": [] }
}
```

Escolha um formato de erro e use o mesmo em toda a API.

Valide toda a entrada, query param incluído: `?page=abacaxi` não derruba nada. E nunca aceite do cliente `id`, `code`, `totalInCents` nem `closedAt` — esses são do servidor.

### Passo 4 — Documente no Swagger

Em `/docs`, e **utilizável**, não só presente: todos os endpoints, schemas de request e response com exemplo preenchido, os códigos de erro possíveis, query params com valores aceitos e defaults, e enum aparecendo como enum.

O teste é simples: alguém que nunca viu a API consegue montar uma requisição válida só pelo `/docs`?

### Passo 5 — Teste com Vitest

> [!IMPORTANT]
> O NestJS vem com Jest. Trocar para Vitest é **parte do desafio** — configuração, path aliases e o runner de integração. É a primeira decisão técnica que a gente vai olhar.

- [ ] Uma transição inválida testada para cada status
- [ ] Recalculo do total ao adicionar e ao remover item
- [ ] Filtros e paginação, incluindo página vazia e `pageSize` acima do teto
- [ ] Ordenação por prioridade na ordem semântica correta
- [ ] Um teste de integração subindo a aplicação

Não queremos porcentagem de cobertura. Queremos que **cada regra `R1`–`R9` tenha um teste que falha se a regra for removida.**

Se quiser um banco separado para os testes não sujarem o de desenvolvimento, o compose tem um serviço `db-test`: `docker compose --profile test up -d` sobe na porta `5433`, com os mesmos 34 registros e dado em memória (some junto com o container). É opcional — transação por teste ou `truncate` no `beforeEach` também resolvem. Só diga no README qual caminho você escolheu.

### Passo 6 — Escreva o README e abra o PR

O `api/README.md` explica como subir do zero, as decisões que você quis justificar (com os contras, no [formato das regras gerais](../docs/como-funciona.md#bibliotecas)), as suposições que você tomou e o que cortou.

---

## Checklist de entrega

- [ ] Banco e API sobem seguindo só o seu README
- [ ] A API lê e escreve no Postgres do `infra/`, e as 20 OS aparecem com os IDs originais
- [ ] Todas as regras `R1`–`R9` implementadas e testadas
- [ ] Erro de negócio com status e corpo padronizados
- [ ] Toda entrada validada, query params inclusive
- [ ] Swagger em `/docs` utilizável
- [ ] Testes passando
- [ ] Decisões justificadas no `api/README.md`

---

## Fora do escopo

Não faça, não vale ponto: autenticação, autorização, upload, e-mail, WebSocket, GraphQL, cache distribuído, deploy, CI, multi-tenancy.

E não precisa: migration, seed, containerizar a API, nem instalar Postgres fora do Docker.

---

## Bônus

Só depois que tudo acima estiver pronto. **Um bônus não compensa um obrigatório faltando.**

- `GET /service-orders/summary` com contagem e valor total agrupados por status — a pergunta que a planilha não respondia (cuidado com a ordem de declaração das rotas)
- Um teste que prova que duas requisições simultâneas de transição não deixam a OS num estado inválido
- `GET /service-orders/:id/history` com o log das mudanças de status
- A API também no compose, subindo junto do banco com um comando só

---

## Estrutura esperada

O banco fica em `infra/`, na raiz do repositório, e é compartilhado com o desafio fullstack — não copie para dentro da sua pasta.

```
challenge-backend-001/
├── README.md          ← este enunciado, não apague
└── api/               ← seu projeto
    ├── README.md      ← o SEU: setup, decisões, suposições
    ├── vitest.config.ts
    └── src/
```
