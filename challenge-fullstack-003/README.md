# challenge-fullstack-003 — Ordens de Serviço ponta a ponta

[![Handbook](https://img.shields.io/badge/📖_Handbook-1E6FEB?style=flat-square)](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/README.md)
[![Regras gerais](https://img.shields.io/badge/📋_Regras_gerais-555?style=flat-square)](../README.md)
[![Contrato de dados](https://img.shields.io/badge/🗂_Contrato_de_dados-555?style=flat-square)](../mocks)

> Leia primeiro as [regras gerais](../README.md) e o [contrato de dados](../mocks/README.md). O que está aqui é só o que é específico deste desafio.

**Foco:** Mini-API + Web + a costura entre os dois · Testes dos dois lados · Documentação
**Stack obrigatória:** NestJS (latest) · Next.js (latest, App Router) · TypeScript `strict` · Tailwind CSS
**Tempo de referência:** 10 a 14 horas. Se estourar muito isso, corte escopo e escreva o que cortou.

---

## Contexto

Mesmo domínio dos outros dois desafios: a empresa de manutenção descrita em [`mocks/`](../mocks/README.md), a planilha compartilhada, a pessoa do atendimento com Ctrl+F.

A diferença aqui é o **escopo por ponta**: cada lado é menor do que nos desafios dedicados, porque o que estamos avaliando é o que acontece **entre** eles.

> [!IMPORTANT]
> Este não é o desafio de backend somado ao de frontend. Se você fizer as duas pontas completas e a integração ficar frágil, você entregou mais trabalho e menos resultado. **A costura é a nota.**

---

## O que construir

### API (`api/`) — mínimo

| Método | Rota | O que faz |
|---|---|---|
| `GET` | `/service-orders` | Lista com paginação, filtro por `status` e por `search` |
| `GET` | `/service-orders/:id` | Detalhe, com cliente e técnico resolvidos |
| `POST` | `/service-orders` | Cria (nasce em `draft`) |
| `PATCH` | `/service-orders/:id/status` | Executa uma transição |
| `POST` | `/service-orders/:id/items` | Adiciona item e recalcula o total |
| `GET` | `/customers` | Lista clientes |
| `GET` | `/technicians` | Lista técnicos |

Não tem `PATCH` genérico, nem remoção de item, nem `summary`, nem ordenação — de propósito. Se sobrar tempo, isso é [bônus](#bônus).

**Regras de negócio:** implemente `R1`–`R9` do [contrato](../mocks/README.md#regras-de-negócio). Escopo de endpoint foi cortado; regra de negócio não.

**Swagger** em `/docs`, com schemas, exemplos e os códigos de erro.

**Seed** a partir dos arquivos de [`mocks/`](../mocks), com os 20 registros e os IDs originais. Persistência livre.

### Web (`web/`) — mínimo

| Tela | O que tem |
|---|---|
| `/service-orders` | Listagem com busca, filtro por status e paginação. Filtro na URL. |
| `/service-orders/[id]` | Detalhe com itens e total, ações de transição e de adicionar item |
| `/service-orders/new` | Criação de OS |

Loading, vazio e erro tratados. Navegação por teclado funcionando, `<label>` nos inputs, foco visível. Funciona em 375px.

Não tem edição de campos, não tem remoção de item, não tem filtro por técnico nem por prioridade. Mesmo motivo.

---

## A parte que importa: a integração

Aqui está a diferença deste desafio para os outros dois.

### 1. O contrato é compartilhado, não duplicado

Os tipos da API não podem ser redigitados à mão no web. Se um campo mudar no backend, o frontend precisa quebrar no `tsc` — não em produção.

Como você resolve é escolha sua, e é **a decisão mais importante do desafio**: pacote compartilhado no monorepo, geração de tipos a partir do OpenAPI, schemas Zod compartilhados, outra coisa. Explique no README **por que essa e não as outras** — com os contras.

Redigitar as interfaces nos dois lados é uma resposta. É a resposta que a gente vai perguntar sobre.

### 2. Erro de negócio chega no usuário como texto útil

Isto é o que o desafio realmente testa. Peça uma transição inválida pela interface — por exemplo, mandar uma OS `done` de volta para `in_progress`.

O caminho completo precisa funcionar:

```
regra R1 violada no domínio
  → erro tipado, não string solta
  → 409 com corpo padronizado
  → cliente HTTP reconhece que é erro de negócio, não falha de rede
  → a tela mostra "Não é possível mudar de 'concluída' para 'em andamento'"
```

O que **não** pode acontecer: `500`, toast com "Erro", `[object Object]`, mensagem em inglês vinda crua do servidor, ou a interface fingir que deu certo.

Trate também os dois casos que sempre esquecem: **API fora do ar** e **resposta lenta**. A tela precisa dizer algo em ambos.

### 3. Sobe com um comando

Alguém clona o seu fork e precisa ter as duas pontas rodando seguindo o README. Um comando na raiz que sobe API e web, ou dois comandos documentados em ordem clara. Portas fixas e documentadas. `.env.example` nas duas pontas.

Se depende de Docker, o `docker-compose.yml` está commitado e funciona.

---

## Testes

### API — Vitest

> [!NOTE]
> O NestJS vem com Jest. A troca para Vitest é parte do desafio.

- [ ] Uma transição inválida testada para cada status
- [ ] Recalculo do total ao adicionar item
- [ ] Paginação e filtro por status, incluindo página vazia
- [ ] Um teste de integração subindo a aplicação

### Web — Playwright

- [ ] Filtrar, recarregar a página e ver o mesmo estado
- [ ] Criar uma OS e encontrá-la na listagem
- [ ] Executar uma transição válida e ver a tela atualizar
- [ ] **Tentar uma transição inválida e ver a mensagem de negócio na tela** — este é o teste central do desafio
- [ ] Adicionar item e ver o total mudar

**Pelo menos um teste de Playwright roda contra a API de verdade**, não contra mock. Documente no README como subir o ambiente de teste. Se você mockar as outras chamadas para ganhar velocidade, tudo bem — diga quais e por quê.

---

## Critérios de aceite

- [ ] As duas pontas sobem seguindo só o seu README
- [ ] Swagger em `/docs` com schemas, exemplos e códigos de erro
- [ ] Os 20 mocks carregados, com os IDs originais
- [ ] Regras `R1`–`R9` implementadas e testadas
- [ ] Tipos compartilhados entre API e web, sem redigitação manual
- [ ] Erro de negócio chega ao usuário como mensagem em português e acionável
- [ ] API fora do ar tratada na interface
- [ ] Filtro e busca na URL, sobrevivendo a reload
- [ ] Loading, vazio e erro tratados
- [ ] Funciona em 375px
- [ ] Nenhum `any` em nenhuma das pontas
- [ ] `npx biome check` limpo nos dois projetos
- [ ] Tabela de bibliotecas preenchida (uma por ponta, ou uma só marcando onde cada lib entra)
- [ ] Vitest e Playwright passando

---

## Fora do escopo

Não faça, não vale ponto: autenticação, upload, e-mail, WebSocket, GraphQL, tema escuro, i18n, gráficos, deploy, CI, migrations versionadas, multi-tenancy.

---

## Bônus

Só depois que tudo acima estiver pronto. **Um bônus não compensa um obrigatório faltando.**

- Os endpoints e telas que foram cortados do escopo mínimo
- Atualização otimista na transição de status, com rollback visível quando a API recusa
- Um teste que prova que a mensagem de erro do backend é a mesma que aparece na tela, sem string duplicada
- `docker compose up` subindo as duas pontas e os testes rodando contra isso

---

## Estrutura esperada

Seu projeto vive dentro de `app/`. Monorepo com workspaces ou duas pastas irmãs — sua escolha, com justificativa no README.

```
challenge-fullstack-003/
├── README.md              ← este enunciado, não apague
└── app/
    ├── README.md          ← o SEU: visão geral, como subir as duas pontas, decisões
    ├── api/
    │   ├── src/
    │   └── vitest.config.ts
    ├── web/
    │   ├── src/
    │   └── e2e/
    └── (shared/, packages/, docker-compose.yml… conforme a sua escolha)
```

O `app/README.md` é o ponto de entrada: alguém que abre o seu PR lê esse arquivo primeiro. READMEs adicionais em `api/` e `web/` são bem-vindos, mas a visão geral e a tabela de bibliotecas moram na raiz do projeto.

> [!TIP]
> Se optar por monorepo com workspaces, isso é uma decisão de ferramenta — vai para a tabela de bibliotecas com prós e contras, como qualquer outra.
