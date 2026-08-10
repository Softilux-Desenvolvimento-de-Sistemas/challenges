-- =============================================================================
-- Desafios Softilux — seed
--
-- GERADO por infra/scripts/generate-seed.mjs a partir dos JSON de
-- challenge-frontend-002/mocks/. Não edite à mão: rode o script.
--
-- Roda automaticamente junto com o 01-schema.sql na primeira subida do
-- container. O initdb só executa com o volume vazio — para recomeçar do zero:
-- docker compose down -v && docker compose up -d
-- =============================================================================

BEGIN;

-- 8 clientes. cus_08 está inativo de propósito (R2).
INSERT INTO customers (id, name, document, email, phone, city, state, active, created_at) VALUES
  ('cus_01', 'Metalúrgica Andrade Ltda', '12.345.678/0001-90', 'compras@metalurgicaandrade.com.br', '+55 41 3322-1180', 'Curitiba', 'PR', true, '2023-11-06T09:12:00-03:00'),
  ('cus_02', 'Padaria Pão Dourado ME', '98.765.432/0001-11', 'contato@paodourado.com.br', '+55 43 3025-4471', 'Londrina', 'PR', true, '2024-02-19T14:40:00-03:00'),
  ('cus_03', 'Clínica Vida Plena', '45.678.912/0001-33', 'administrativo@vidaplena.med.br', '+55 44 3226-9900', 'Maringá', 'PR', true, '2024-05-30T11:05:00-03:00'),
  ('cus_04', 'Transportes Ribeiro S.A.', '23.456.789/0001-45', 'manutencao@transportesribeiro.com.br', '+55 47 3433-7712', 'Joinville', 'SC', true, '2023-08-14T08:25:00-03:00'),
  ('cus_05', 'Supermercado Bom Preço', '34.567.891/0001-56', 'financeiro@bomprecosuper.com.br', '+55 45 3038-2200', 'Cascavel', 'PR', true, '2024-09-02T16:50:00-03:00'),
  ('cus_06', 'Escritório Contábil Nogueira', '56.789.123/0001-67', 'ti@contabilnogueira.com.br', '+55 41 3077-6543', 'Curitiba', 'PR', true, '2025-01-21T10:15:00-03:00'),
  ('cus_07', 'Hotel Serra Azul', '67.891.234/0001-78', 'engenharia@hotelserraazul.com.br', '+55 45 3521-8080', 'Foz do Iguaçu', 'PR', true, '2025-03-17T13:30:00-03:00'),
  ('cus_08', 'Indústria Têxtil Marchetti', '78.912.345/0001-89', 'compras@textilmarchetti.com.br', '+55 47 3222-4004', 'Blumenau', 'SC', false, '2022-06-08T09:00:00-03:00');

-- 6 técnicos. tec_06 está inativo de propósito (R7).
INSERT INTO technicians (id, name, email, specialties, active) VALUES
  ('tec_01', 'Aline Ferraz', 'aline.ferraz@softilux-demo.com.br', ARRAY['electrical', 'automation']::technician_specialty[], true),
  ('tec_02', 'Bruno Tanaka', 'bruno.tanaka@softilux-demo.com.br', ARRAY['hydraulic']::technician_specialty[], true),
  ('tec_03', 'Camila Rezende', 'camila.rezende@softilux-demo.com.br', ARRAY['refrigeration', 'electrical']::technician_specialty[], true),
  ('tec_04', 'Diego Moura', 'diego.moura@softilux-demo.com.br', ARRAY['network', 'electrical']::technician_specialty[], true),
  ('tec_05', 'Eduarda Lins', 'eduarda.lins@softilux-demo.com.br', ARRAY['automation', 'network']::technician_specialty[], true),
  ('tec_06', 'Fábio Antunes', 'fabio.antunes@softilux-demo.com.br', ARRAY['hydraulic', 'refrigeration']::technician_specialty[], false);

-- 20 ordens de serviço, com a distribuição de status descrita no contrato.
INSERT INTO service_orders (id, code, customer_id, technician_id, title, description, priority, status, opened_at, scheduled_for, closed_at, total_in_cents) VALUES
  ('os_0001', 'OS-2026-0001', 'cus_01', 'tec_01', 'Manutenção preventiva em painel elétrico', 'Painel principal do galpão 1 apresentou disparo do disjuntor geral em duas ocasiões no último mês. Cliente pediu inspeção completa antes da parada programada.', 'high', 'in_progress', '2026-07-14T09:10:00-03:00', '2026-08-10T09:00:00-03:00', null, 85500),
  ('os_0002', 'OS-2026-0002', 'cus_02', 'tec_03', 'Reparo em câmara fria', 'Câmara fria da produção parou de refrigerar durante a madrugada. Risco de perda de matéria-prima. Atendimento emergencial.', 'urgent', 'done', '2026-06-02T07:30:00-03:00', '2026-06-03T08:00:00-03:00', '2026-06-03T15:45:00-03:00', 233000),
  ('os_0003', 'OS-2026-0003', 'cus_03', null, 'Instalação de rede estruturada no novo consultório', 'Ala nova com seis consultórios precisa de cabeamento até o rack existente. Obra civil já concluída.', 'medium', 'open', '2026-07-28T10:05:00-03:00', '2026-08-12T09:00:00-03:00', null, 114000),
  ('os_0004', 'OS-2026-0004', 'cus_04', 'tec_02', 'Vazamento na tubulação do lavador de frota', 'Vazamento constante na alimentação do lavador. Consumo de água subiu 30% na última conta.', 'high', 'in_progress', '2026-07-30T08:20:00-03:00', '2026-08-08T08:00:00-03:00', null, 90800),
  ('os_0005', 'OS-2026-0005', 'cus_05', null, 'Orçamento para automação das portas do estoque', 'Cliente pediu proposta para automatizar as duas portas de acesso ao estoque refrigerado. Ainda sem levantamento técnico.', 'low', 'draft', '2026-08-04T14:40:00-03:00', null, null, 0),
  ('os_0006', 'OS-2026-0006', 'cus_01', 'tec_04', 'Queda intermitente da rede no galpão 2', 'Coletores de dados perdem conexão em horários variados. Bloqueada aguardando o cliente liberar acesso ao rack durante a produção.', 'high', 'blocked', '2026-07-09T09:45:00-03:00', '2026-08-11T09:00:00-03:00', null, 39000),
  ('os_0007', 'OS-2026-0007', 'cus_06', 'tec_01', 'Troca de quadro de distribuição', 'Quadro antigo sem espaço para novos circuitos. Substituição completa com certificação e laudo.', 'medium', 'done', '2026-05-19T10:00:00-03:00', '2026-05-26T09:00:00-03:00', '2026-05-26T17:10:00-03:00', 169000),
  ('os_0008', 'OS-2026-0008', 'cus_07', 'tec_03', 'Ar-condicionado da recepção sem refrigeração', 'Split da recepção liga mas não gela. Alta temporada, atendimento prioritário.', 'urgent', 'in_progress', '2026-08-05T11:15:00-03:00', '2026-08-07T09:00:00-03:00', null, 84000),
  ('os_0009', 'OS-2026-0009', 'cus_02', null, 'Revisão elétrica do forno industrial', 'Revisão anual exigida pelo seguro. Cliente ainda vai confirmar a data de parada.', 'medium', 'open', '2026-08-01T08:50:00-03:00', null, null, 0),
  ('os_0010', 'OS-2026-0010', 'cus_04', 'tec_05', 'Integração das catracas com o sistema de ponto', 'Duas catracas novas precisam enviar marcações para o sistema de ponto já existente.', 'medium', 'open', '2026-07-22T15:30:00-03:00', '2026-08-18T09:00:00-03:00', null, 90000),
  ('os_0011', 'OS-2026-0011', 'cus_03', 'tec_02', 'Entupimento na pia da sala de esterilização', 'Escoamento lento há três dias, com retorno de água. Sala fora de uso até a resolução.', 'high', 'done', '2026-04-08T09:20:00-03:00', '2026-04-08T13:00:00-03:00', '2026-04-08T16:05:00-03:00', 32000),
  ('os_0012', 'OS-2026-0012', 'cus_05', 'tec_03', 'Manutenção nos expositores refrigerados', 'Manutenção preventiva contratada para os oito expositores da área de laticínios.', 'medium', 'in_progress', '2026-07-25T07:00:00-03:00', '2026-08-09T08:00:00-03:00', null, 120000),
  ('os_0013', 'OS-2026-0013', 'cus_08', null, 'Levantamento de carga elétrica da tecelagem', 'Cancelada a pedido do cliente após adiamento da ampliação do parque de máquinas.', 'low', 'cancelled', '2026-03-02T10:30:00-03:00', null, '2026-03-14T14:00:00-03:00', 0),
  ('os_0014', 'OS-2026-0014', 'cus_07', 'tec_04', 'Cabeamento do novo bloco de apartamentos', 'Bloco C com 34 pontos de rede previstos, um por apartamento mais os pontos de serviço do andar.', 'medium', 'open', '2026-08-03T12:10:00-03:00', '2026-08-20T09:00:00-03:00', null, 323000),
  ('os_0015', 'OS-2026-0015', 'cus_06', null, 'Dúvida sobre nota fiscal da OS-2026-0007', 'Aberta por engano pelo cliente como ordem de serviço. Tratada pelo financeiro e cancelada no mesmo dia.', 'low', 'cancelled', '2026-06-01T09:00:00-03:00', null, '2026-06-01T11:30:00-03:00', 0),
  ('os_0016', 'OS-2026-0016', 'cus_01', 'tec_05', 'Automação da esteira de corte', 'Bloqueada aguardando entrega dos sensores pelo fornecedor. Programação do CLP já iniciada em bancada.', 'high', 'blocked', '2026-06-24T08:15:00-03:00', '2026-08-14T09:00:00-03:00', null, 322000),
  ('os_0017', 'OS-2026-0017', 'cus_02', 'tec_01', 'Instalação de tomadas na área de produção', 'Nove pontos de tomada 20A para os novos equipamentos da linha de confeitaria.', 'low', 'done', '2026-05-05T09:40:00-03:00', '2026-05-12T09:00:00-03:00', '2026-05-12T14:20:00-03:00', 99000),
  ('os_0018', 'OS-2026-0018', 'cus_04', null, 'Substituição das lâmpadas do pátio por LED', 'Ideia levantada na visita técnica. Aguardando o cliente definir se entra no orçamento deste ano.', 'low', 'draft', '2026-08-06T15:05:00-03:00', null, null, 0),
  ('os_0019', 'OS-2026-0019', 'cus_05', 'tec_02', 'Bomba d''água do reservatório parou', 'Loja sem abastecimento nos banheiros e no açougue. Atendimento no mesmo dia.', 'urgent', 'done', '2026-02-17T07:50:00-03:00', '2026-02-17T09:00:00-03:00', '2026-02-17T12:40:00-03:00', 210000),
  ('os_0020', 'OS-2026-0020', 'cus_03', 'tec_04', 'Wi-Fi da sala de espera com sinal fraco', 'Pacientes reclamam de queda de conexão. Sugerido reforço com dois access points.', 'low', 'open', '2026-07-31T14:25:00-03:00', null, null, 116000);

-- Itens das OS. OS sem item existe de propósito — R4 diz que ela não pode ir
-- para done, e é caso de teste.
INSERT INTO service_order_items (service_order_id, position, description, quantity, unit_price_in_cents) VALUES
  ('os_0001', 1, 'Inspeção termográfica de painel', 1, 48000),
  ('os_0001', 2, 'Troca de disjuntor tripolar 63A', 3, 12500),
  ('os_0002', 1, 'Substituição de compressor 1/2 HP', 1, 189000),
  ('os_0002', 2, 'Carga de gás refrigerante R404A', 2, 22000),
  ('os_0003', 1, 'Ponto de rede Cat6 instalado', 12, 9500),
  ('os_0004', 1, 'Troca de trecho de tubulação PVC 50mm', 6, 7800),
  ('os_0004', 2, 'Mão de obra hidráulica (hora)', 4, 11000),
  ('os_0006', 1, 'Diagnóstico de rede (hora)', 3, 13000),
  ('os_0007', 1, 'Quadro de distribuição 24 disjuntores', 1, 74000),
  ('os_0007', 2, 'Instalação e certificação', 1, 95000),
  ('os_0008', 1, 'Limpeza e higienização de split 24000 BTU', 1, 26000),
  ('os_0008', 2, 'Reparo de placa eletrônica', 1, 58000),
  ('os_0010', 1, 'Configuração de controlador de acesso', 2, 45000),
  ('os_0011', 1, 'Desentupimento com equipamento rotativo', 1, 32000),
  ('os_0012', 1, 'Revisão de expositor refrigerado', 8, 15000),
  ('os_0014', 1, 'Ponto de rede Cat6 instalado', 34, 9500),
  ('os_0016', 1, 'Programação de CLP (hora)', 16, 18000),
  ('os_0016', 2, 'Sensor indutivo M12', 4, 8500),
  ('os_0017', 1, 'Ponto de tomada 20A instalado', 9, 11000),
  ('os_0019', 1, 'Bomba centrífuga 1 CV', 1, 142000),
  ('os_0019', 2, 'Instalação hidráulica e testes', 1, 68000),
  ('os_0020', 1, 'Access point dual band + instalação', 2, 58000);

-- -----------------------------------------------------------------------------
-- Conferência do próprio seed.
--
-- Se qualquer uma destas falhar, o container NÃO sobe — e é melhor assim: você
-- descobre agora, e não depois de uma hora depurando um total errado que veio
-- do dado inicial. As três checagens são as invariantes do contrato.
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  divergentes integer;
BEGIN
  IF (SELECT count(*) FROM customers)      <> 8 THEN RAISE EXCEPTION 'seed: esperado 8 clientes'; END IF;
  IF (SELECT count(*) FROM technicians)    <> 6 THEN RAISE EXCEPTION 'seed: esperado 6 técnicos'; END IF;
  IF (SELECT count(*) FROM service_orders) <> 20 THEN RAISE EXCEPTION 'seed: esperado 20 OS'; END IF;

  -- totalInCents === soma de (quantity * unit_price_in_cents), sempre.
  SELECT count(*) INTO divergentes
  FROM service_orders o
  LEFT JOIN (
    SELECT service_order_id, sum(quantity * unit_price_in_cents) AS total
    FROM service_order_items
    GROUP BY service_order_id
  ) i ON i.service_order_id = o.id
  WHERE o.total_in_cents <> coalesce(i.total, 0);

  IF divergentes > 0 THEN
    RAISE EXCEPTION 'seed: % OS com total divergente da soma dos itens', divergentes;
  END IF;
END $$;

COMMIT;
