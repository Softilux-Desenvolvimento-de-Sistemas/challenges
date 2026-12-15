# challenge-frontend-002 — Painel de Ordens de Serviço

[![Regras gerais](https://img.shields.io/badge/📋_Regras_gerais-555?style=flat-square)](../docs/como-funciona.md)
[![Contrato de dados](https://img.shields.io/badge/🗂_Contrato_de_dados-555?style=flat-square)](../CONTRATO.md)

> Leia primeiro as [regras gerais](../docs/como-funciona.md) e o [contrato de dados](../CONTRATO.md). Aqui está só o que é específico deste desafio.

**Foco:** Next.js · Consumo dos mocks · Testes E2E com Playwright
**Stack obrigatória:** Next.js (App Router) · TypeScript `strict` · Tailwind CSS
**Tempo de referência:** 6 a 10 horas. Se estourar muito, corte escopo e escreva o que cortou.

---

## O que você entrega

O atendimento da empresa de manutenção descrita no [contrato](../CONTRATO.md) trabalha com a planilha aberta o dia inteiro. Quando um cliente liga perguntando "e a minha OS?", a pessoa usa Ctrl+F.

Você entrega o painel que substitui essa planilha. **Quem vai usar não é técnico e vai abrir isso umas 200 vezes por dia** — é esse o público, não é uma vitrine.

No fim, alguém clona o seu fork, roda o app seguindo o seu README e consegue: encontrar uma OS, abrir o detalhe, criar uma nova, mudar o status e mexer nos itens.

---

## O caminho, em ordem

### Passo 1 — Decida de onde vêm os dados

Não existe API neste desafio: você consome os JSON que já estão aqui dentro, em [`mocks/`](./mocks) — 8 clientes, 6 técnicos e 20 OS. **Como** é escolha sua — Route Handlers do Next servindo os arquivos como se fossem uma API, MSW interceptando as requisições, Server Components lendo direto, outra coisa que você justifique.

Os arquivos ficam em `challenge-frontend-002/mocks/`, **um nível acima do seu app em `web/`**. Ler de fora da raiz do projeto Next dá um pouco de trabalho (caminho, `tsconfig`, build) — se preferir mover a pasta para dentro do `web/`, mova, é decisão sua; só diga no README que moveu. Mover pode; editar o conteúdo, não.

O que se espera: **a camada de dados isolada o suficiente para trocar o mock por uma API real mexendo em um lugar só.** `fetch` espalhado pelos componentes conta contra.

Escrita não precisa sobreviver a reload. Precisa refletir na interface na hora e de forma consistente: se você criar uma OS e voltar para a lista, ela está lá.

### Passo 2 — Listagem (`/service-orders`)

A tela principal, onde a pessoa passa o dia.

- Tabela ou lista com `code`, cliente, título, prioridade, status, técnico, valor total e data de abertura
- Busca por código e título
- Filtro por status (múltipla escolha) e por prioridade
- Ordenação por data de abertura e por prioridade
- Paginação

> [!IMPORTANT]
> **Busca, filtro, ordenação e página vivem na URL.** `/service-orders?status=open,blocked&sort=-openedAt&page=2` tem que abrir exatamente esse estado. A pessoa do atendimento vai favoritar "as urgentes abertas" e mandar link no chat. Estado só em `useState` não passa.

### Passo 3 — Detalhe (`/service-orders/[id]`)

- Todos os campos da OS, com cliente e técnico resolvidos por nome, não por ID
- Itens com quantidade, valor unitário e subtotal, mais o total
- Datas: aberta em, agendada para, fechada em
- Ações de mudar status e atribuir técnico, com **só as transições válidas disponíveis**. Numa OS `done`, nenhuma — e botão desabilitado com explicação é melhor que botão ausente.

### Passo 4 — Criação, edição e itens

- Formulário para criar OS e editar os campos editáveis, com validação em português ancorada no campo
- Cliente inativo não pode ser selecionado; técnico inativo não pode ser atribuído
- OS em status terminal não é editável, e a interface diz isso antes da pessoa tentar
- Adicionar e remover item, com o **total recalculado na hora**
- Valor exibido como `R$ 1.234,56`; entrada em formato amigável, mas o dado é inteiro em centavos

### Passo 5 — Trate os estados e a acessibilidade

Toda tela que carrega dado precisa tratar, de forma visível:

| Estado | Não vale |
|---|---|
| **Carregando** | Tela em branco. Use skeleton ou indicador claro. |
| **Vazio** | Tabela vazia sem explicação. Diga o que aconteceu e o que fazer. |
| **Erro** | `console.error`. A pessoa precisa ver e ter como tentar de novo. |
| **Ação em andamento** | Botão que aceita cinco cliques. Desabilite e sinalize. |

"Nenhum resultado para este filtro" é diferente de "não existe nenhuma OS". Trate os dois.

Acessibilidade não é enfeite — é o que separa quem sabe HTML de quem sabe `<div>`:

- [ ] Navegação por teclado: `Tab`, `Enter`, `Esc` para fechar overlay
- [ ] Foco visível sempre. Se removeu o outline, colocou outra coisa no lugar.
- [ ] Todo input com `<label>` associado, e erro de validação anunciado, não só pintado de vermelho
- [ ] Status e prioridade legíveis **sem depender de cor** — texto, ícone ou forma junto
- [ ] HTML semântico: `<table>` para tabela, `<button>` para ação, `<a>` para navegação

Funciona em 1440px e em 375px. Tabela em tela pequena precisa de uma solução — scroll horizontal explícito ou virar cartão. Escolha e explique.

### Passo 6 — Teste com Playwright

Os fluxos que a pessoa do atendimento faz de verdade:

- [ ] Filtrar por status, recarregar a página e ver o mesmo estado
- [ ] Buscar por código e abrir o detalhe pelo resultado
- [ ] Criar uma OS e encontrá-la na listagem
- [ ] Submeter o formulário inválido e ver o erro no campo certo
- [ ] Fazer uma transição válida e ver a tela atualizar; abrir uma OS `done` e confirmar que não há transição disponível
- [ ] Adicionar item e ver o total mudar

Teste que só verifica se um texto existe na página não prova nada. **Teste a interação e o resultado dela.** Use seletores estáveis — `getByRole` e `getByLabel` na frente, `data-testid` quando não houver alternativa. Classe do Tailwind quebra no próximo refactor.

### Passo 7 — Escreva o README e abra o PR

O `web/README.md` explica como rodar do zero, as decisões que você quis justificar (com os contras, no [formato das regras gerais](../docs/como-funciona.md#bibliotecas)), as suposições que tomou e o que cortou.

---

## Sobre o visual

Layout limpo e consistente: espaçamento previsível, hierarquia clara, alinhamento que não dança entre telas. Biblioteca de componentes (shadcn/ui, Radix, Mantine…) é bem-vinda.

**Não estamos avaliando design.** Estamos avaliando se a informação está organizada para quem usa isso 200 vezes por dia — densidade adequada, o que importa primeiro, nada de scroll para ver o essencial.

---

## Checklist de entrega

- [ ] `npm install && npm run dev` sobe o app seguindo só o seu README
- [ ] Listagem, detalhe, formulário e itens funcionando
- [ ] As 20 OS, os 8 clientes e os 6 técnicos aparecendo, com os IDs originais
- [ ] Busca, filtro, ordenação e página na URL, sobrevivendo a reload
- [ ] Carregando, vazio e erro tratados em toda tela que carrega dado
- [ ] Checklist de acessibilidade cumprida
- [ ] Funciona em 375px
- [ ] Camada de dados isolada
- [ ] Playwright passando
- [ ] Decisões justificadas no `web/README.md`

---

## Fora do escopo

Não faça, não vale ponto: login, tema escuro, i18n, gráficos e dashboard, notificações, PWA, animação elaborada, deploy, CI, backend real.

---

## Bônus

Só depois que tudo acima estiver pronto. **Um bônus não compensa um obrigatório faltando.**

- Filtro por técnico, incluindo as não atribuídas
- Atualização otimista na mudança de status, com rollback visível se falhar
- Filtros preservados ao ir para o detalhe e voltar, com a rolagem no mesmo ponto
- Um teste de acessibilidade automatizado no Playwright
- Virtualização da lista com 500+ registros gerados no mock, com medição antes e depois

---

## Estrutura esperada

```
challenge-frontend-002/
├── README.md          ← este enunciado, não apague
├── mocks/             ← os dados: customers, technicians, service-orders
└── web/               ← seu projeto
    ├── README.md      ← o SEU: setup, decisões, suposições
    ├── playwright.config.ts
    ├── src/
    └── e2e/
```
