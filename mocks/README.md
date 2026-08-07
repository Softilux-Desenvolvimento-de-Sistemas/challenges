# Mocks — contrato de dados

Esta pasta é o **contrato compartilhado pelos três desafios**. Não importa se você está fazendo o desafio de backend, de frontend ou o fullstack: os dados são estes.

| Arquivo | Registros | O que é |
|---|---|---|
| [`customers.json`](./customers.json) | 8 | Clientes |
| [`technicians.json`](./technicians.json) | 6 | Técnicos |
| [`service-orders.json`](./service-orders.json) | 20 | Ordens de serviço |

> [!IMPORTANT]
> **Não edite estes arquivos.** Se o seu desafio precisa de mais dados, gere-os no seu seed — mas os 20 registros originais precisam continuar existindo com os mesmos IDs. Os critérios de aceite fazem referência a eles.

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

### Duas coisas que costumam passar batido

**Dinheiro é inteiro, em centavos.** `48000` são R$ 480,00. Nada de `float` para valor monetário — a formatação para o usuário é responsabilidade da camada de apresentação.

**Datas são ISO 8601 com offset `-03:00`.** Não são UTC. Se você tratar como UTC vai exibir tudo três horas adiantado.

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
> Os 20 registros de `service-orders.json` respeitam todas essas regras. Se o seu seed quebrar alguma, o bug é do seed.

---

## Distribuição dos dados

Os 20 registros foram montados para você não precisar inventar cenário de teste:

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

Fica a seu critério — e a escolha entra na tabela de bibliotecas do seu README:

- **Backend** — importar os JSON num seed e popular a persistência que você escolher
- **Frontend** — importar direto, servir via Route Handler do Next, ou interceptar com MSW
- **Fullstack** — seed na API; o web consome a API, não os arquivos

O que **não** vale: copiar os dados para dentro do componente ou do service. Leia dos arquivos.
