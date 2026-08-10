# Contrato de dados

Este arquivo é o **contrato compartilhado pelos três desafios**. Não importa qual você está fazendo: as entidades, os valores possíveis, o ciclo de vida da OS e as regras de negócio são estes.

São 34 registros: 8 clientes, 6 técnicos e 20 ordens de serviço. **Onde eles moram depende do seu desafio:**

| Desafio | De onde vêm os dados |
|---|---|
| [`challenge-backend-001`](./challenge-backend-001) | Do Postgres em [`infra/`](./infra), que já sobe com tudo dentro |
| [`challenge-frontend-002`](./challenge-frontend-002) | Dos JSON em [`challenge-frontend-002/mocks/`](./challenge-frontend-002/mocks) |
| [`challenge-fullstack-003`](./challenge-fullstack-003) | Do Postgres em [`infra/`](./infra), que já sobe com tudo dentro |

> [!IMPORTANT]
> **Não edite os mocks nem o seed.** Se o seu desafio precisa de mais dados, crie-os pela própria aplicação — mas os 34 registros originais precisam continuar existindo com os mesmos IDs. Os critérios de aceite fazem referência a eles.

---

## O domínio

Uma empresa de manutenção predial e industrial atende chamados de clientes. Cada chamado vira uma **ordem de serviço (OS)**, que é atribuída a um técnico, ganha itens (peças e mão de obra) e caminha por um ciclo de vida até ser concluída ou cancelada.

---

## `Customer`

```jsonc
{
  "id": "cus_01",
  "name": "Metalúrgica Andrade Ltda",
  "document": "12.345.678/0001-90",  // CNPJ formatado
  "email": "compras@metalurgicaandrade.com.br",
  "phone": "+55 41 3322-1180",
  "city": "Curitiba",
  "state": "PR",                     // UF, 2 letras
  "active": true,
  "createdAt": "2023-11-06T09:12:00-03:00"
}
```

`cus_08` está **inativo** de propósito. Cliente inativo não pode receber OS nova.

## `Technician`

```jsonc
{
  "id": "tec_01",
  "name": "Aline Ferraz",
  "email": "aline.ferraz@softilux-demo.com.br",
  "specialties": ["electrical", "automation"],
  "active": true
}
```

Especialidades possíveis: `electrical` · `hydraulic` · `refrigeration` · `network` · `automation`

`tec_06` está **inativo** de propósito. Técnico inativo não pode ser atribuído a uma OS.

## `ServiceOrder`

```jsonc
{
  "id": "os_0001",
  "code": "OS-2026-0001",            // único, legível, exibido para o usuário
  "customerId": "cus_01",
  "technicianId": "tec_01",          // null quando ainda não atribuída
  "title": "Manutenção preventiva em painel elétrico",
  "description": "Painel principal do galpão 1 apresentou...",
  "priority": "high",                // low | medium | high | urgent
  "status": "in_progress",
  "openedAt": "2026-07-14T09:10:00-03:00",
  "scheduledFor": "2026-08-10T09:00:00-03:00",  // null se ainda não agendada
  "closedAt": null,                  // preenchido ao entrar em status terminal
  "items": [
    { "description": "Inspeção termográfica de painel", "quantity": 1, "unitPriceInCents": 48000 },
    { "description": "Troca de disjuntor tripolar 63A", "quantity": 3, "unitPriceInCents": 12500 }
  ],
  "totalInCents": 85500
}
```

### Três coisas que costumam passar batido

**Dinheiro é inteiro, em centavos.** `48000` são R$ 480,00. Nada de `float` para valor monetário — a formatação para o usuário é responsabilidade da camada de apresentação.

**Datas são ISO 8601 com offset `-03:00`.** Não são UTC. Se você tratar como UTC vai exibir tudo três horas adiantado.

**O item não tem `id` aqui** porque a identidade dele é interna — no banco, `service_order_items` tem um `id` próprio. Se o seu desafio precisa endereçar um item específico (remover, por exemplo), exponha esse `id` no item que a sua API devolve. Ele é do servidor: o cliente nunca envia.

### Invariante do total

```
totalInCents === soma de (item.quantity * item.unitPriceInCents)
```

Sempre. Uma OS sem itens tem `totalInCents: 0`. O total é **derivado** — se você deixar o cliente enviar `totalInCents` no corpo da requisição, isso conta contra você.

---

## Ciclo de vida da OS

```
                    ┌──────────────┐
     draft ───────► │     open     │ ───────► in_progress ───────► done
       │            └──────────────┘               ▲   │
       │                    │                      │   ▼
       │                    │                   blocked
       │                    │                      │
       └────────────────────┴──────────────────────┴──────► cancelled
```

| Status | Significa | Transições permitidas |
|---|---|---|
| `draft` | Rascunho, ainda não é um compromisso | `open`, `cancelled` |
| `open` | Aberta, aguardando execução | `in_progress`, `cancelled` |
| `in_progress` | Técnico em campo | `blocked`, `done`, `cancelled` |
| `blocked` | Parada por dependência externa | `in_progress`, `cancelled` |
| `done` | Concluída | — (terminal) |
| `cancelled` | Cancelada | — (terminal) |

### Regras de negócio

Estas regras existem para dar o que testar. Quem implementar backend precisa cobrir **todas** com teste.

| # | Regra |
|---|---|
| R1 | Só as transições da tabela acima são válidas. Qualquer outra é erro de negócio, não erro de servidor. |
| R2 | Não dá para sair de `draft` sem `customerId` preenchido e um cliente **ativo**. |
| R3 | Não dá para entrar em `in_progress` sem técnico atribuído. |
| R4 | Não dá para entrar em `done` com a lista de itens vazia. |
| R5 | Ao entrar em `done` ou `cancelled`, `closedAt` é preenchido pelo servidor. Em qualquer outro status, `closedAt` é `null`. |
| R6 | OS em status terminal é imutável: não aceita edição de campos nem de itens. |
| R7 | Técnico inativo não pode ser atribuído a nenhuma OS. |
| R8 | `code` é único e gerado pelo servidor. O cliente nunca envia. |
| R9 | `quantity` ≥ 1 e `unitPriceInCents` ≥ 0, ambos inteiros. |

> [!NOTE]
> As 20 OS iniciais respeitam todas essas regras — no backend e no fullstack, o seed confere isso na própria subida do banco. Se algo divergir, o bug é nosso: abra uma issue.

---

## Distribuição dos dados

As 20 OS foram montadas para você não precisar inventar cenário de teste:

| Status | Quantidade |
|---|---|
| `open` | 5 |
| `done` | 5 |
| `in_progress` | 4 |
| `draft` | 2 |
| `blocked` | 2 |
| `cancelled` | 2 |

Também tem, de propósito: OS sem técnico, OS sem itens, OS sem agendamento, OS de cliente inativo (`os_0013`), OS com um único item de quantidade alta (`os_0014`, 34 unidades) e prioridades das quatro faixas. Use isso.

---

## Como consumir

- **Backend e fullstack** — `cd infra && docker compose up -d`. O banco sobe com o schema e os 34 registros já dentro; a sua API lê e escreve nele. No fullstack, o web consome a sua API — nunca os arquivos.
- **Frontend** — os JSON de [`challenge-frontend-002/mocks/`](./challenge-frontend-002/mocks), do jeito que você preferir: Route Handler do Next servindo como se fosse uma API, MSW interceptando, Server Component lendo direto.

O que **não** vale em nenhum dos três: copiar dado para dentro de componente ou de service. Leia da origem.

> [!NOTE]
> No banco os nomes são `snake_case` (`total_in_cents`) e os itens ficam em tabela separada. **A resposta da sua API segue o formato deste contrato**, `camelCase` e com `items` dentro da OS — a tradução é sua.
