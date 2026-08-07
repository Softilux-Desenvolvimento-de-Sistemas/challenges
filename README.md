# Desafios técnicos — Softilux

Três desafios, três focos diferentes. Você faz **um** — o que combinou com quem te enviou o convite.

| Desafio | Foco | O que você entrega |
|---|---|---|
| [`challenge-backend-001`](./challenge-backend-001) | Backend | API REST em NestJS, documentada no Swagger, testada com Vitest |
| [`challenge-frontend-002`](./challenge-frontend-002) | Frontend | App em Next.js + Tailwind consumindo os mocks, testado com Playwright |
| [`challenge-fullstack-003`](./challenge-fullstack-003) | Fullstack | Mini-API + web integrados ponta a ponta, com teste dos dois lados |

Todos partem do mesmo domínio e do mesmo contrato de dados: **[`mocks/`](./mocks)**. Leia essa pasta antes de qualquer coisa.

---

## O que estamos avaliando de verdade

Não é se o código funciona. É se dá para trabalhar com você.

Um desafio que faz tudo, sem um teste que preste e sem uma linha explicando por que as decisões foram tomadas, perde para um desafio com escopo menor bem justificado. **Escopo cortado com explicação é sinal de maturidade. Escopo cortado em silêncio é sinal de pressa.**

Se algo no enunciado estiver ambíguo, resolva do jeito que te parecer melhor e **escreva a suposição no README**. Não trave esperando resposta.

---

## Bibliotecas

Este é o ponto central dos três desafios, então leia com atenção.

O núcleo obrigatório é fixo:

| | |
|---|---|
| **Linguagem** | TypeScript, `strict: true` |
| **Backend** | NestJS (última versão estável) |
| **Frontend** | Next.js (última versão estável) |
| **Estilo** | Tailwind CSS |

Em volta disso, **use as bibliotecas que quiser**. ORM, validação, state management, componentes, datas, HTTP client — escolha o que preferir.

A contrapartida: no README do seu projeto, **justifique as escolhas que você considera importantes justificar.**

Não queremos a lista completa do `package.json` transcrita. Queremos as decisões. O que você escolhe explicar — e o que você acha que dispensa explicação — diz tanto quanto a explicação em si.

O formato:

| Biblioteca | Por que entrou | Prós | Contras | Alternativa que descartei |
|---|---|---|---|---|
| zod | Validar o corpo das requisições e derivar os tipos do mesmo schema | Schema é a fonte da verdade do tipo; erros já vêm estruturados | Mensagem padrão é ruim para o usuário final, precisei mapear | class-validator — é o padrão do Nest, mas exige manter classe e tipo em paralelo |

**A coluna que mais pesa é a de contras.** Toda biblioteca tem um custo — bundle, acoplamento, curva de aprendizado, manutenção, risco de abandono. Quem só lista vantagens não avaliou, escolheu por hábito.

A coluna da alternativa descartada é o que mostra que houve comparação. "Não considerei nada além disso" é uma resposta aceitável **se for verdade** e se você disser por quê.

---

## Como entregar

**1. Faça um fork deste repositório.**

**2. Crie uma branch para o seu trabalho.**

**3. Desenvolva dentro da pasta do seu desafio.** Ela já tem o `README.md` do enunciado — o seu projeto nasce ali dentro:

```
challenge-backend-001/
├── README.md          ← o enunciado (não apague; seu README vai dentro do projeto)
└── api/               ← seu projeto
    ├── README.md      ← o SEU README: setup, decisões, justificativas
    ├── src/
    └── ...
```

**4. Abra um Pull Request** do seu fork para a `main` deste repositório.

- Preencha o template. O campo **"Por quê"** é o que mais lemos.
- Releia o próprio diff antes de marcar como pronto — é parte da avaliação.

> [!NOTE]
> O processo de entrega é parte do desafio. Branch, commits e PR são avaliados junto com o código.

---

## Como avaliamos

| Critério | Peso | O que olhamos |
|---|---|---|
| **Decisões documentadas** | Alto | O que você escolheu justificar. Os contras são reais? Houve comparação? |
| **Testes** | Alto | Testam comportamento e regra de negócio, ou só o caminho feliz? |
| **Corretude do domínio** | Alto | As regras dos mocks foram implementadas, incluindo os casos ruins |
| **Legibilidade** | Alto | Dá para entender sem você explicar? Nomes dizem o que a coisa faz? |
| **Tratamento de erro** | Médio | Erro de negócio vira 4xx com mensagem útil, não 500 genérico |
| **Documentação** | Médio | Alguém clona e roda em 5 minutos seguindo o seu README? |
| **Git** | Médio | Commits com significado e histórico legível |
| **Escopo** | Médio | Fez o combinado? Cortou algo? Avisou? |

### O que não avaliamos

Para você não gastar tempo onde não vale:

- **Design bonito.** Layout limpo e consistente basta. Não queremos Dribbble.
- **Cobertura de teste em porcentagem.** Queremos os testes certos, não muitos testes.
- **Deploy.** Rodar local é suficiente.
- **Autenticação**, a não ser que o enunciado do seu desafio peça.
- **Quantidade de features.** Escopo do enunciado feito bem > escopo do enunciado + três extras pela metade.
- **Velocidade de entrega.** Combine o prazo e cumpra; entregar antes não é ponto extra.

---

## Antes de abrir o PR

- [ ] `README.md` do projeto explica como rodar, do zero, sem você por perto
- [ ] As escolhas que você quis justificar estão justificadas, com contras e alternativas
- [ ] Suposições que você tomou estão escritas no README
- [ ] Testes passando
- [ ] Você releu o próprio diff

---

## Travou?

Se o enunciado está ambíguo: **decida, documente a decisão e siga.** Isso é o comportamento certo, não um plano B.

Se travou em algo técnico por mais de 45 minutos sem progresso, fale com quem te enviou o desafio. Pedir ajuda não conta contra você.

## Achou um problema no enunciado?

Abra uma issue ou corrija no seu PR e comente. Enunciado com erro é bug, e apontar bug conta a seu favor.
