# challenge-frontend-002 — Painel de Ordens de Serviço

[![Handbook](https://img.shields.io/badge/📖_Handbook-1E6FEB?style=flat-square)](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/README.md)
[![Regras gerais](https://img.shields.io/badge/📋_Regras_gerais-555?style=flat-square)](../README.md)
[![Contrato de dados](https://img.shields.io/badge/🗂_Contrato_de_dados-555?style=flat-square)](../mocks)

> Leia primeiro as [regras gerais](../README.md) e o [contrato de dados](../mocks/README.md). O que está aqui é só o que é específico deste desafio.

**Foco:** Next.js · Integração com os mocks · Testes E2E com Playwright
**Stack obrigatória:** Next.js (latest, App Router) · TypeScript `strict` · Tailwind CSS
**Tempo de referência:** 6 a 10 horas. Se estourar muito isso, corte escopo e escreva o que cortou.

---

## Contexto

O atendimento da empresa de manutenção descrita em [`mocks/`](../mocks/README.md) trabalha com a planilha aberta o dia inteiro. Quando um cliente liga perguntando "e a minha OS?", a pessoa do atendimento usa Ctrl+F.

Você vai construir o painel que essa pessoa vai usar o dia inteiro. **Ela não é técnica, e vai abrir isso umas 200 vezes por dia.** Esse é o público — não é uma vitrine.

---

## O que construir

### 1. Listagem — `/service-orders`

A tela principal. É onde a pessoa passa o dia.

- Tabela ou lista com: `code`, cliente, título, prioridade, status, técnico, valor total e data de abertura
- **Busca** por código e título
- **Filtros** por status (múltipla escolha), prioridade e técnico — incluindo "não atribuídas"
- **Ordenação** por data de abertura, prioridade e valor
- **Paginação**
- Prioridade e status com identificação visual — e **não só por cor** (leia [Acessibilidade](#acessibilidade))

> [!IMPORTANT]
> **Filtros, busca, ordenação e página vivem na URL.** `/service-orders?status=open,blocked&sort=-openedAt&page=2` tem que abrir exatamente o mesmo estado. A pessoa do atendimento vai querer favoritar "as urgentes abertas" e mandar link no chat. Estado de filtro guardado só em `useState` não passa.

### 2. Detalhe — `/service-orders/[id]`

- Todos os campos da OS, com cliente e técnico resolvidos (nome, não ID)
- Lista de itens com quantidade, valor unitário e subtotal, mais o total
- Linha do tempo: aberta em, agendada para, fechada em
- Ações: mudar status e atribuir técnico
- **Só as transições válidas aparecem.** Numa OS `done`, nenhuma. Botão desabilitado com explicação é melhor que botão ausente.

### 3. Criação e edição

- Formulário para criar OS e editar as editáveis
- Validação no cliente com mensagem em português, ancorada no campo
- Cliente inativo não pode ser selecionado; técnico inativo não pode ser atribuído
- OS em status terminal não é editável — a UI precisa deixar isso claro antes da pessoa tentar

### 4. Gestão de itens

- Adicionar e remover itens da OS
- **Total recalculado na hora**, sem recarregar
- Valor exibido em `R$ 1.234,56`; entrada em formato amigável, mas o dado é inteiro em centavos

---

## Requisitos técnicos

### Origem dos dados

Não existe API neste desafio. Você consome [`mocks/`](../mocks) — e **como** é escolha sua, que entra na tabela de bibliotecas:

- Route Handlers do Next servindo os JSON como se fossem uma API
- MSW interceptando as requisições
- Server Components lendo os arquivos direto
- Outra abordagem que você justifique

O que se espera: **a camada de dados isolada o suficiente para trocar o mock por uma API real mexendo em um lugar só.** Se `fetch` está espalhado pelos componentes, isso conta contra.

Escritas não precisam persistir entre reloads. Precisam refletir na interface imediatamente e de forma consistente — se você criar uma OS e voltar para a lista, ela está lá.

### Estados da interface

Cada tela que carrega dado precisa tratar, de forma visível:

| Estado | Não vale |
|---|---|
| **Carregando** | Tela em branco. Use skeleton ou indicador claro. |
| **Vazio** | Tabela vazia sem explicação. Diga o que aconteceu e o que fazer. |
| **Erro** | `console.error`. A pessoa precisa ver e ter como tentar de novo. |
| **Ação em andamento** | Botão que aceita cinco cliques. Desabilite e sinalize. |

Estado vazio de "nenhum resultado para este filtro" é diferente de "não existe nenhuma OS". Trate os dois.

### Acessibilidade

Não é enfeite — é o que separa quem sabe HTML de quem sabe `<div>`.

- [ ] Navegação completa por teclado: `Tab`, `Enter`, `Esc` para fechar overlay
- [ ] Foco visível, sempre. Se você removeu o outline, colocou outra coisa no lugar.
- [ ] Todo input com `<label>` associado
- [ ] Erro de validação anunciado, não só pintado de vermelho
- [ ] Status e prioridade legíveis **sem depender de cor** — texto, ícone ou forma junto
- [ ] Contraste mínimo AA (4.5:1) no texto
- [ ] HTML semântico: `<table>` para tabela, `<button>` para ação, `<a>` para navegação

### Responsividade

Funciona em 1440px e em 375px. Tabela em tela pequena precisa de uma solução — scroll horizontal explícito ou virar cartões. Escolha e explique no README.

### Testes — Playwright

E2E cobrindo os fluxos que a pessoa do atendimento faz de verdade:

- [ ] Filtrar por status e conferir que a URL reflete o filtro
- [ ] Recarregar a página com filtro na URL e ver o mesmo estado
- [ ] Buscar por código e abrir o detalhe pelo resultado
- [ ] Criar uma OS e encontrá-la na listagem
- [ ] Tentar submeter o formulário inválido e ver o erro no campo certo
- [ ] Executar uma transição de status válida e ver a tela atualizar
- [ ] Abrir uma OS `done` e confirmar que não há ação de transição disponível
- [ ] Adicionar item e ver o total mudar

Teste que só verifica se o texto existe na página não prova nada. **Teste a interação e o resultado dela.**

Use seletores estáveis: `getByRole` e `getByLabel` na frente, `data-testid` quando não houver alternativa. Seletor de classe CSS quebra no próximo refactor de Tailwind.

---

## Sobre o visual

Layout limpo e consistente. Espaçamento previsível, hierarquia clara, alinhamento que não dança entre telas.

**Não estamos avaliando design.** Estamos avaliando se a informação está organizada para quem usa isso 200 vezes por dia — densidade adequada, o que importa em primeiro lugar, nada de scroll para ver o essencial.

Biblioteca de componentes (shadcn/ui, Radix, Mantine, o que for) é bem-vinda. Vai para a tabela como qualquer outra — incluindo os contras.

---

## Critérios de aceite

- [ ] `npm install && npm run dev` sobe o app seguindo só o seu README
- [ ] As quatro áreas (listagem, detalhe, formulário, itens) funcionando
- [ ] Filtros, busca, ordenação e página na URL, sobrevivendo a reload
- [ ] Os 20 mocks aparecendo, com os IDs originais
- [ ] Loading, vazio e erro tratados em toda tela que carrega dado
- [ ] Checklist de acessibilidade cumprida
- [ ] Funciona em 375px
- [ ] Camada de dados isolada
- [ ] Nenhum `any` no código
- [ ] `npx biome check` limpo
- [ ] Tabela de bibliotecas preenchida no README do projeto
- [ ] Playwright passando em `npx playwright test`

---

## Fora do escopo

Não faça, não vale ponto: login, tema escuro, i18n, gráficos e dashboard, notificações, PWA, animação elaborada, deploy, CI, backend real.

---

## Bônus

Só depois que tudo acima estiver pronto.

- Atualização otimista na mudança de status, com rollback visível se a operação falhar
- Filtros preservados ao navegar para o detalhe e voltar, com a rolagem no mesmo ponto
- Um teste de acessibilidade automatizado no Playwright
- Virtualização da lista com 500+ registros gerados no mock, com medição antes e depois

---

## Estrutura esperada

```
challenge-frontend-002/
├── README.md          ← este enunciado, não apague
└── web/
    ├── README.md      ← o SEU: setup, decisões, tabela de bibliotecas, suposições
    ├── package.json
    ├── biome.json
    ├── playwright.config.ts
    ├── .env.example
    ├── src/
    └── e2e/
```
