# challenge-backend-001 — API de Ordens de Serviço

[![Handbook](https://img.shields.io/badge/📖_Handbook-1E6FEB?style=flat-square)](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/README.md)
[![Regras gerais](https://img.shields.io/badge/📋_Regras_gerais-555?style=flat-square)](../README.md)
[![Contrato de dados](https://img.shields.io/badge/🗂_Contrato_de_dados-555?style=flat-square)](../mocks)

> Leia primeiro as [regras gerais](../README.md) e o [contrato de dados](../mocks/README.md). O que está aqui é só o que é específico deste desafio.

**Foco:** API REST · Documentação Swagger · Testes com Vitest
**Stack obrigatória:** NestJS (latest) · TypeScript `strict`
**Tempo de referência:** 6 a 10 horas. Se estourar muito isso, corte escopo e escreva o que cortou.

---

## Contexto

A empresa de manutenção do domínio descrito em [`mocks/`](../mocks/README.md) controla ordens de serviço numa planilha compartilhada. Já perderam prazo por OS que ninguém viu, já cobraram valor errado por total somado à mão, e não conseguem responder "quantas OS urgentes estão abertas agora?".

Você vai construir a API que substitui a planilha.

---

## O que construir

### Ordens de serviço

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

### Apoio

| Método | Rota | O que faz |
|---|---|---|
| `GET` | `/customers` | Lista clientes, com filtro por `active` |
| `GET` | `/technicians` | Lista técnicos, com filtro por `active` e por `specialty` |
| `GET` | `/service-orders/summary` | Contagem e valor total agrupados por status |

O `summary` é o que responde a pergunta que a planilha não respondia. Cuidado com a ordem de declaração das rotas.

### Listagem

`GET /service-orders` precisa suportar:

| Query param | Comportamento |
|---|---|
| `page`, `pageSize` | Paginação. Defina os defaults e o teto de `pageSize` — e documente. |
| `status` | Filtra por um ou mais status |
| `priority` | Filtra por uma ou mais prioridades |
| `customerId` | Filtra por cliente |
| `technicianId` | Filtra por técnico. Precisa ter como buscar as **não atribuídas**. |
| `search` | Busca textual em `code` e `title`, sem diferenciar maiúsculas |
| `sort` | Pelo menos por `openedAt`, `priority` e `totalInCents`, asc e desc |

A resposta traz os dados e os metadados da paginação. O formato é seu — só seja consistente entre os endpoints.

> [!TIP]
> Ordenar por `priority` não é ordenar a string em ordem alfabética. `urgent` vem antes de `high`, que vem antes de `medium`. Se você ordenar alfabeticamente, `high` vem antes de `low` que vem antes de `medium` e de `urgent` — e ninguém vai achar isso útil.

---

## Requisitos técnicos

### Regras de negócio

As nove regras (`R1`–`R9`) da [seção de ciclo de vida](../mocks/README.md#ciclo-de-vida-da-os) são o coração do desafio. Implemente todas.

Regra de negócio violada é **`409 Conflict` ou `422`**, com mensagem que diz o que aconteceu e o que era esperado. Não é `500`. Não é `400` genérico com "Bad Request".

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

### Validação

Toda entrada externa é validada — regra do handbook. Query params inclusive: `?page=abacaxi` não pode derrubar nada.

Nunca aceite do cliente: `id`, `code`, `totalInCents`, `closedAt`. São do servidor.

### Persistência

**Livre.** Em memória, SQLite, Postgres com Docker, o que você preferir. A escolha vale ponto pela justificativa, não pela sofisticação — repositório em memória bem isolado é uma resposta excelente se você explicar por quê.

O seed vem dos arquivos de [`mocks/`](../mocks). Os 20 registros precisam existir com os mesmos IDs quando a API sobe.

### Swagger

Em `/docs`, e precisa estar **utilizável**, não só presente:

- [ ] Todos os endpoints, com descrição do que fazem
- [ ] Schemas de request e response, com exemplo preenchido
- [ ] Todos os códigos de resposta possíveis, incluindo os de erro
- [ ] Query params documentados, com valores aceitos e defaults
- [ ] Enums aparecendo como enum, não como `string`

O teste é simples: alguém que nunca viu a API consegue montar uma requisição válida só pelo `/docs`?

### Testes — Vitest

> [!IMPORTANT]
> O NestJS vem com Jest. Trocar para Vitest é **parte do desafio** — configuração, `path aliases` e o runner de e2e. Não é um detalhe de infraestrutura: é a primeira decisão técnica que a gente vai olhar.

Cobertura obrigatória:

- [ ] **Uma transição inválida testada para cada status.** Nove regras, nove comportamentos.
- [ ] Recalculo do total ao adicionar e ao remover item
- [ ] Filtros e paginação da listagem, incluindo página vazia e `pageSize` acima do teto
- [ ] Ordenação por prioridade na ordem semântica correta
- [ ] Pelo menos um teste de integração de ponta a ponta subindo a aplicação

Não queremos porcentagem. Queremos que **cada regra da tabela `R1`–`R9` tenha um teste que falha se a regra for removida.**

---

## Critérios de aceite

- [ ] `npm install && npm run start:dev` sobe a API seguindo só o seu README
- [ ] Swagger em `/docs` com os itens da checklist acima
- [ ] Os 20 mocks carregados no seed, com os IDs originais
- [ ] Todas as regras `R1`–`R9` implementadas e testadas
- [ ] Erro de negócio com status e corpo padronizados
- [ ] Toda entrada validada, incluindo query params
- [ ] Nenhum `any` no código
- [ ] `npx biome check` limpo
- [ ] Tabela de bibliotecas preenchida no README do projeto
- [ ] Testes passando em `npm run test:run`

---

## Fora do escopo

Não faça, não vale ponto: autenticação, autorização, upload de arquivo, e-mail, WebSocket, GraphQL, cache distribuído, deploy, CI, migrations versionadas, multi-tenancy.

---

## Bônus

Só depois que tudo acima estiver pronto. Vale mais **nada** do que um bônus com o obrigatório incompleto.

- Um teste que prova que duas requisições simultâneas de transição não deixam a OS num estado inválido
- `GET /service-orders/:id/history` com o log das mudanças de status
- Um endpoint de exportação em CSV que respeita os mesmos filtros da listagem
- `Dockerfile` + `docker-compose.yml` que sobem tudo com um comando

---

## Estrutura esperada

```
challenge-backend-001/
├── README.md          ← este enunciado, não apague
└── api/
    ├── README.md      ← o SEU: setup, decisões, tabela de bibliotecas, suposições
    ├── package.json
    ├── biome.json
    ├── vitest.config.ts
    ├── .env.example
    └── src/
```
