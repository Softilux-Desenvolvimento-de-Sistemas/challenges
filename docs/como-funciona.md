# Como funciona o desafio

Três desafios, três focos. Você faz **um** — o que combinou com quem te enviou o convite.

| Desafio | Foco | O que você entrega | Tempo |
|---|---|---|---|
| [`challenge-backend-001`](../challenge-backend-001) | Backend | API REST em NestJS sobre Postgres, documentada no Swagger e testada com Vitest | 6–10h |
| [`challenge-frontend-002`](../challenge-frontend-002) | Frontend | Painel em Next.js + Tailwind consumindo os mocks, testado com Playwright | 6–10h |
| [`challenge-fullstack-003`](../challenge-fullstack-003) | Fullstack | API + painel conversando entre si, com banco no Docker e teste dos dois lados | 8–12h |

Os três partem do mesmo domínio e das mesmas regras: **[`CONTRATO.md`](../CONTRATO.md)**.

```
repo/
├── CONTRATO.md               ← o domínio: entidades, ciclo de vida, regras R1–R9
├── infra/                    ← banco em Docker, já com os dados dentro
├── challenge-backend-001/    ← usa o infra/
├── challenge-frontend-002/
│   └── mocks/                ← os JSON, que são a origem de dados deste desafio
└── challenge-fullstack-003/  ← usa o infra/
```

---

## Como funciona

1. **Leia o [`CONTRATO.md`](../CONTRATO.md).** As entidades, o ciclo de vida da OS e as nove regras de negócio. Vem antes de qualquer código.
2. **Deixe a máquina pronta.** Node em todos os desafios, mais Docker no backend e no fullstack — o passo a passo é o [handbook de ambiente de desenvolvimento](https://github.com/Softilux-Desenvolvimento-de-Sistemas/.github/blob/main/devs/onboarding/dev-environment.md).
3. **Faça um fork** deste repositório e **crie uma branch** para o seu trabalho.
4. **Desenvolva dentro da pasta do seu desafio**, sem apagar o enunciado. O README do desafio diz onde seu projeto nasce.
5. **Abra um Pull Request** do seu fork para a `main` daqui. Preencha o template — o campo **"Por quê"** é o que mais lemos — e releia o próprio diff antes de marcar como pronto.

> [!NOTE]
> O processo de entrega é parte do desafio. Branch, commits e PR são avaliados junto com o código.

Se algo no enunciado estiver ambíguo: **decida, escreva a suposição no seu README e siga.** Isso é o comportamento certo, não um plano B.

---

## O que estamos avaliando de verdade

Não é se o código funciona. É se dá para trabalhar com você.

Um desafio que faz tudo, sem um teste que preste e sem uma linha explicando as decisões, perde para um desafio com escopo menor bem justificado. **Escopo cortado com explicação é sinal de maturidade. Escopo cortado em silêncio é sinal de pressa.**

| Critério | Peso | O que olhamos |
|---|---|---|
| **Decisões documentadas** | Alto | O que você escolheu justificar. Os contras são reais? Houve comparação? |
| **Testes** | Alto | Testam comportamento e regra de negócio, ou só o caminho feliz? |
| **Corretude do domínio** | Alto | As regras dos mocks foram implementadas, incluindo os casos ruins |
| **Legibilidade** | Alto | Dá para entender sem você explicar? |
| **Tratamento de erro** | Médio | Erro de negócio vira 4xx com mensagem útil, não 500 genérico |
| **Documentação** | Médio | Alguém clona e roda em 5 minutos seguindo o seu README? |
| **Git e escopo** | Médio | Commits com significado; fez o combinado e avisou o que cortou |

**O que não avaliamos**, para você não gastar tempo onde não vale: design bonito (layout limpo basta), porcentagem de cobertura, deploy, autenticação, quantidade de features e velocidade de entrega.

---

## Bibliotecas

O núcleo obrigatório é fixo — TypeScript com `strict: true`, NestJS no backend, Next.js e Tailwind no front, nas versões estáveis mais recentes. **Em volta disso, use as bibliotecas que quiser:** ORM, validação, state management, componentes, datas, HTTP client.

A contrapartida: no README do seu projeto, **justifique as escolhas que você considera importantes justificar.** Não queremos o `package.json` transcrito — queremos as decisões. O que você escolhe explicar, e o que acha que dispensa explicação, diz tanto quanto a explicação em si.

O formato:

| Biblioteca | Por que entrou | Prós | Contras | Alternativa que descartei |
|---|---|---|---|---|
| zod | Validar o corpo das requisições e derivar os tipos do mesmo schema | Schema é a fonte da verdade do tipo; erros já vêm estruturados | Mensagem padrão é ruim para o usuário final, precisei mapear | class-validator — é o padrão do Nest, mas exige manter classe e tipo em paralelo |

**A coluna que mais pesa é a de contras.** Toda biblioteca tem um custo: bundle, acoplamento, curva de aprendizado, manutenção, risco de abandono. Quem só lista vantagens não avaliou, escolheu por hábito. E a coluna da alternativa descartada é o que mostra que houve comparação — "não considerei nada além disso" vale como resposta **se for verdade** e se você disser por quê.

---

## Antes de abrir o PR

- [ ] O README do seu projeto explica como rodar, do zero, sem você por perto
- [ ] As escolhas que você quis justificar estão justificadas, com contras e alternativas
- [ ] As suposições que você tomou estão escritas
- [ ] Testes passando
- [ ] Você releu o próprio diff

---

## Travou?

Travou em algo técnico por mais de 45 minutos sem progresso? Fale com quem te enviou o desafio. **Pedir ajuda não conta contra você.**

Achou um problema no enunciado? Abra uma issue ou corrija no seu PR e comente. Enunciado com erro é bug, e apontar bug conta a seu favor.
