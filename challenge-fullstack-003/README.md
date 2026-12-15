# challenge-fullstack-003 — Ordens de Serviço ponta a ponta

[![Regras gerais](https://img.shields.io/badge/📋_Regras_gerais-555?style=flat-square)](../docs/como-funciona.md)
[![Contrato de dados](https://img.shields.io/badge/🗂_Contrato_de_dados-555?style=flat-square)](../CONTRATO.md)
[![Ambiente de desenvolvimento](https://img.shields.io/badge/🐳_Ambiente_e_Docker-555?style=flat-square)](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/onboarding/dev-environment.md)

> Leia primeiro as [regras gerais](../docs/como-funciona.md) e o [contrato de dados](../CONTRATO.md). Aqui está só o que é específico deste desafio.

**Foco:** uma API, um front e os dois conversando
**Stack obrigatória:** NestJS · Next.js (App Router) · TypeScript `strict` · Tailwind · Postgres no Docker
**Tempo de referência:** 8 a 12 horas. Se estourar muito, corte escopo e escreva o que cortou.

---

## O que você entrega

Um projeto em que alguém clona o seu fork, segue o seu README e consegue **usar** o painel de ordens de serviço da empresa de manutenção descrita no [contrato](../CONTRATO.md):

- abrir a lista de OS, buscar e filtrar
- abrir uma OS e ver os itens e o total
- criar uma OS
- mudar o status de uma OS e adicionar item
- tentar uma mudança de status que o negócio proíbe e **ler na tela, em português, por que não deu**

O front conversa com a **sua** API, e a API guarda os dados no **Postgres** — não em mock, não em memória.

Você não está sendo avaliado por quantidade de tela nem de endpoint. Está sendo avaliado por como constrói uma API, como constrói um front e como liga os dois.

---

## O caminho, em ordem

### Passo 1 — Deixe a máquina pronta e suba o banco

Node e Docker instalados, seguindo o handbook: **[Ambiente de desenvolvimento](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/onboarding/dev-environment.md)** ([Windows + WSL2](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/onboarding/dev-environment.md#8-docker) · [macOS](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/onboarding/dev-environment.md#5-docker)). É o mesmo ambiente que a gente usa no dia a dia — se você nunca subiu um serviço com Docker, é aqui que aprende o básico.

```bash
cd infra                   # na raiz do repositório
docker compose up -d       # sobe o Postgres já com dado dentro
docker compose ps          # espere aparecer healthy
```

```
DATABASE_URL=postgresql://softilux:softilux@localhost:5432/service_orders
```

**Isto a gente dá pronto para você:** o [`docker-compose.yml`](../infra/docker-compose.yml) comentado, o schema e o seed com os 34 registros do contrato e os IDs originais ([`infra/initdb/`](../infra/initdb)). Não precisa escrever migration nem seed.

As quatro tabelas:

| Tabela | O que guarda |
|---|---|
| `customers` | Os 8 clientes |
| `technicians` | Os 6 técnicos |
| `service_orders` | As 20 OS, sem os itens |
| `service_order_items` | Os itens de cada OS |

> [!IMPORTANT]
> O banco é `snake_case` (`total_in_cents`); o [contrato](../CONTRATO.md) é `camelCase` com os itens dentro da OS (`totalInCents`, `items`). **A resposta da sua API segue o contrato, não a forma da tabela.** Essa tradução é sua.

O schema tem algumas constraints que repetem regras do contrato. Elas são rede de segurança, não a sua validação: se uma delas estourar em runtime, virou erro de driver e o usuário leva um `500`. A regra tem que ser checada no seu domínio **antes** de chegar no banco.

Para recomeçar do zero: `docker compose down -v && docker compose up -d`. Se a porta `5432` já estiver ocupada na sua máquina, troque o lado de fora no compose (`"5434:5432"`) e ajuste a URL.

### Passo 2 — Construa a API (`app/api/`)

| Método | Rota | O que faz |
|---|---|---|
| `GET` | `/service-orders` | Lista com paginação, filtro por `status` e busca por `search` |
| `GET` | `/service-orders/:id` | Detalhe, com cliente e técnico resolvidos |
| `POST` | `/service-orders` | Cria (nasce em `draft`) |
| `PATCH` | `/service-orders/:id/status` | Executa uma transição de status |
| `POST` | `/service-orders/:id/items` | Adiciona item e recalcula o total |
| `GET` | `/customers` | Lista clientes |
| `GET` | `/technicians` | Lista técnicos |

É só isso. Não tem `PATCH` genérico, remoção de item nem ordenação — de propósito.

**As regras de negócio `R1`–`R9` do [contrato](../CONTRATO.md#regras-de-negócio), sim, todas.** Escopo de endpoint foi cortado; regra de negócio não. Regra violada é `409` (ou `422`), com um corpo padronizado que diga o que aconteceu — nunca `500`, nunca `400` com "Bad Request".

**Swagger em `/docs`**, o suficiente para alguém montar uma requisição válida sem perguntar nada para você.

### Passo 3 — Construa o web (`app/web/`)

| Tela | O que tem |
|---|---|
| `/service-orders` | Lista com busca, filtro por status e paginação — **com o filtro na URL**, sobrevivendo a reload |
| `/service-orders/[id]` | Detalhe com itens e total, ações de mudar status e adicionar item |
| `/service-orders/new` | Criação de OS |

Sem edição de campo, sem remoção de item, sem filtro por técnico ou prioridade. Mesmo motivo.

Toda tela que carrega dado trata **carregando, vazio e erro**. `<label>` nos inputs, foco visível, navegação por teclado funcionando, e funciona em 375px.

### Passo 4 — Ligue as duas pontas

**Como você liga é escolha sua.** Cliente HTTP à mão, `fetch` numa camada de dados, Server Components chamando a API, a biblioteca que você preferir. Não existe resposta certa aqui — existe a sua, explicada no README.

O que precisa ser verdade no fim:

1. **O web só tem um caminho para falar com a API.** Trocar a URL base ou tratar um erro novo se resolve em um lugar, não em oito componentes.
2. **Erro de negócio chega ao usuário como texto útil.** Mande uma OS `done` de volta para `in_progress` pela interface: a regra `R1` é violada no domínio, a API responde `409` com corpo padronizado, o front reconhece que é erro de negócio (e não falha de rede) e a tela mostra algo como *"Não é possível mudar de 'concluída' para 'em andamento'"*. O que não vale: `500`, toast com "Erro", `[object Object]`, mensagem em inglês crua do servidor, ou a tela fingir que deu certo.
3. **API fora do ar e resposta lenta também são casos.** Derrube a API com o web aberto. A tela precisa dizer alguma coisa.

Este passo é o que separa este desafio dos outros dois. Se as duas pontas ficarem bonitas e a costura frágil, você entregou mais trabalho e menos resultado.

### Passo 5 — Teste

**API, com Vitest** (o Nest vem com Jest; trocar faz parte do desafio):

- [ ] Uma transição inválida para cada status
- [ ] Recalculo do total ao adicionar item
- [ ] Paginação e filtro por status, incluindo página vazia
- [ ] Um teste subindo a aplicação de verdade

**Web, com Playwright:**

- [ ] Filtrar, recarregar a página e ver o mesmo estado
- [ ] Criar uma OS e encontrá-la na lista
- [ ] Fazer uma transição válida e ver a tela atualizar
- [ ] **Tentar uma transição inválida e ver a mensagem de negócio na tela** — este é o teste central do desafio

Pelo menos um teste de Playwright roda contra a API de verdade, não contra mock. Mockar o resto para ganhar velocidade é aceitável — diga quais e por quê.

Se quiser um banco separado para os testes não sujarem o de desenvolvimento, o compose tem um serviço `db-test`: `docker compose --profile test up -d` sobe na porta `5433`, com os mesmos 34 registros e dado em memória (some junto com o container). Usar é opcional — transação por teste ou `truncate` no `beforeEach` também resolvem. Só diga no README qual caminho você escolheu.

### Passo 6 — Escreva o README e abra o PR

O `app/README.md` é o que a gente lê primeiro:

- como subir tudo, na ordem: banco, API, web. Portas fixas e documentadas.
- o que fazer enquanto o banco ainda está subindo (a API precisa esperar o `healthy`)
- as decisões que você quis justificar, com os contras — no [formato das regras gerais](../docs/como-funciona.md#bibliotecas)
- o que você cortou, se cortou, e por quê

---

## Checklist de entrega

- [ ] Banco, API e web sobem seguindo só o seu README
- [ ] A API lê e escreve no Postgres do `infra/`, e as 20 OS aparecem com os IDs originais
- [ ] Regras `R1`–`R9` implementadas e testadas
- [ ] Swagger em `/docs`
- [ ] O web consome a sua API, com um caminho único de acesso a dados
- [ ] Erro de negócio chega ao usuário em português e acionável
- [ ] API fora do ar tratada na interface
- [ ] Filtro e busca na URL, sobrevivendo a reload
- [ ] Carregando, vazio e erro tratados
- [ ] Funciona em 375px
- [ ] Vitest e Playwright passando
- [ ] Decisões justificadas no `app/README.md`

---

## Fora do escopo

Não faça, não vale ponto: autenticação, upload, e-mail, WebSocket, GraphQL, tema escuro, i18n, gráficos, deploy, CI, multi-tenancy.

E não precisa: migration, seed, containerizar a API e o web, nem instalar Postgres fora do Docker.

---

## Bônus

Só depois que tudo acima estiver pronto. **Um bônus não compensa um obrigatório faltando.**

- Os endpoints e as telas que ficaram fora do escopo mínimo
- O tipo do contrato definido em um lugar só — pacote compartilhado, geração a partir do Swagger, o que você preferir — em vez de redigitado nas duas pontas
- Atualização otimista na mudança de status, com rollback visível quando a API recusa
- API e web também no compose, subindo junto do banco com um comando

---

## Estrutura esperada

```
repo/
├── CONTRATO.md            ← o domínio e as regras
├── infra/                 ← a gente dá pronto: o banco
└── challenge-fullstack-003/
    ├── README.md          ← este enunciado, não apague
    └── app/               ← seu projeto
        ├── README.md      ← o SEU: como subir, decisões, suposições
        ├── api/
        └── web/
```

Monorepo com workspaces ou duas pastas irmãs dentro de `app/` — sua escolha, com uma linha de justificativa. O `infra/` fica na raiz porque não é seu código, é o ambiente, e é o mesmo banco do desafio de backend: não copie para dentro da sua pasta.
