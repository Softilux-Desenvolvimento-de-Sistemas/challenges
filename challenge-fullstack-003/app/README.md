# Ordens de Serviço — Challenge Fullstack

Sistema de gestão de ordens de serviço (OS) para uma empresa de manutenção predial e industrial. API em NestJS + Drizzle/PostgreSQL, web em Next.js (App Router), tipos compartilhados entre as duas pontas via um pacote no monorepo.

## Como subir o projeto

Pré-requisitos: Node.js 22+, Docker e Docker Compose.

Na raiz de `app/`:

```bash
# 1. Instala as dependências de todos os workspaces
npm install

# 2. Sobe o banco de dados
docker compose up -d

# 3. Compila o pacote de tipos compartilhados
cd shared && npm run build && cd ..

# 4. Roda as migrations e popula o banco com os 20 registros originais
cd api
npx drizzle-kit migrate
npx tsx src/db/seed/index.ts
cd ..
```

Depois, em dois terminais separados:

```bash
# Terminal 1 — API (porta 3000)
cd api && npm run start:dev

# Terminal 2 — Web (porta 3001)
cd web && npm run dev
```

- API: http://localhost:3000
- Swagger: http://localhost:3000/docs
- Web: http://localhost:3001/service-orders

## Estrutura

Monorepo com npm workspaces: `api/`, `web/` e `shared/` como pacotes irmãos, geridos por um único `package.json` na raiz de `app/`.

## Testes

### API — Vitest

```bash
cd api && npm test
```

Cobre:
- Uma transição inválida testada para cada status (R1)
- Recálculo do total ao adicionar item
- Paginação e filtro por status, incluindo página vazia
- Um teste de integração (e2e) subindo a aplicação Nest inteira via Supertest

### Web — Playwright

Pré-requisito: API (porta 3000) e Web (porta 3001) precisam estar rodando — os testes batem contra os servidores reais, não contra mock.

```bash
cd web && npx playwright test
```

Roda em Chromium, Firefox e WebKit. Configurado com `workers: 1` (execução sequencial): rodar em paralelo local sobrecarregava a API com requisições simultâneas e causava falhas intermitentes por timeout, não por bug de comportamento.

Cobre:
- Criar uma OS e encontrar na listagem
- Filtrar por status, recarregar a página e manter o mesmo estado (filtro na URL)
- Executar uma transição válida e ver a tela atualizar
- **Tentar uma transição inválida e ver a mensagem de negócio na tela** — teste central do desafio
- Adicionar item e ver o total mudar

**Sobre "pelo menos um teste rodando contra a API de verdade":** todos os testes rodam contra a API real (nenhuma chamada é mockada). O teste de transição inválida usa o `request` do Playwright para preparar o cenário via chamadas diretas à API (criar a OS e movê-la para `open`), e só então interage pela interface — simulando uma condição real de corrida (a tela mostra os botões válidos para o status carregado, mas o status muda por fora antes da confirmação, e a API recusa a transição). Esse caminho foi escolhido porque a interface só exibe botões para transições válidas segundo `STATUS_TRANSITIONS` — não há como forçar um clique inválido pela UI sem essa condição de corrida.

## Decisões e justificativas

| Decisão | Por quê | Contras | Alternativa descartada |
|---|---|---|---|
| Monorepo com npm workspaces | Precisava compartilhar tipos entre API e web sem duplicar. Workspaces resolvem isso com zero configuração extra (sem Turborepo, sem Nx) | Build multi-etapa manual (é preciso compilar `shared/` antes de rodar `api`/`web`); sem cache de build entre pacotes | Duas pastas irmãs sem workspace, com geração de tipos via OpenAPI — mais robusto a longo prazo, mas exigiria mais uma ferramenta e mais setup pra um projeto desse tamanho |
| Tipos compartilhados como interfaces TypeScript puras (`shared/`) | Simples de entender e de manter no tempo que tinha disponível; zero dependência nova | Validação de runtime (DTOs) ainda vive só na API, duplicando a "forma" do dado (embora não o tipo) | Zod compartilhado (schema + tipo no mesmo lugar) — mais robusto, ficou como possível evolução |
| Drizzle ORM | Já tenho familiaridade com SQL puro (uso IBExpert no trabalho); queria uma camada fina que não escondesse o SQL gerado | Ecossistema mais novo que Prisma/TypeORM, menos exemplos prontos | TypeORM — é o recomendado pela doc do Nest, mas decorators espalhados pareciam menos previsíveis que o builder do Drizzle |
| PostgreSQL via Docker Compose | Único jeito de garantir "sobe com um comando" sem exigir instalação local de banco | Exige Docker instalado | SQLite embutido — mais simples de rodar, mas foge do "banco relacional de verdade" que o domínio pede |
| Vitest na API / Playwright no web | Exigência do desafio | Vitest exigiu remover o Jest padrão do Nest e ajustar `tsconfig`/scripts manualmente | — |
| Confirmação em dois passos antes de mudar o status de uma OS | Mudança de status tem efeito real (principalmente para status terminais); um clique único parecia arriscado demais | Um passo a mais na interação | Aplicar direto no clique — mais rápido, mas mais fácil de errar |
| `workers: 1` no Playwright local | Execução paralela sobrecarregava a API local e causava falhas intermitentes por timeout | Suíte mais lenta | Manter paralelismo padrão e aumentar timeouts — descartado por mascarar o sintoma em vez de resolver a causa |

## Suposições assumidas

- **Sem endpoint de atribuição de técnico**: o enunciado não lista uma rota para isso, então a atribuição de técnico não está disponível na versão atual — uma OS só entra em `in_progress` se já tiver nascido com técnico, o que hoje não é possível via API. Ficou registrado como limitação conhecida (impacta a cobertura real da regra R7, que não pôde ser testada por não haver caminho de atribuição).
- **Itens são texto livre, sem catálogo**: o contrato de dados modela item como `{ description, quantity, unitPriceInCents }` digitado livremente, sem vínculo com um cadastro de peças/serviços. Mantive fiel ao contrato.
- **Cliente inativo não aparece no formulário de criação de OS**: em vez de deixar escolher e devolver erro depois, o dropdown de clientes já filtra só os ativos.
- **Sem ordenação na listagem**: como o enunciado cortou esse escopo de propósito, a ordem dos resultados segue o retorno padrão do banco.
- **Listagem exibe o `customerId`, não o nome do cliente**: o endpoint `GET /service-orders` não resolve as relações (só o `GET /service-orders/:id` faz isso, por design). Ficou como melhoria possível — resolver isso exigiria um `join` também na listagem.