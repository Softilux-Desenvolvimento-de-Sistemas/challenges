import { test, expect } from '@playwright/test';

test.describe('Ordens de Serviço', () => {
  test('cria uma OS e encontra ela na listagem', async ({ page }) => {
    const uniqueTitle = `OS teste Playwright ${Date.now()}`;

    await page.goto('/service-orders/new');

    await page.getByLabel('Cliente').selectOption({ index: 1 });
    await page.getByLabel('Título').fill(uniqueTitle);
    await page.getByLabel('Descrição').fill('Descrição de teste automatizado');
    await page.getByLabel('Prioridade').selectOption('low');

    await page.getByRole('button', { name: 'Criar OS' }).click();

    await expect(page).toHaveURL(/\/service-orders\/os_\d+/);
    await expect(page.getByText(uniqueTitle)).toBeVisible();

    await page.goto(`/service-orders?search=${encodeURIComponent(uniqueTitle)}`);
    await expect(page.getByText(uniqueTitle)).toBeVisible();
  });

  test('filtra por status, recarrega a página e mantém o mesmo estado', async ({ page }) => {
    await page.goto('/service-orders?status=done');

    await expect(page.getByRole('combobox')).toHaveValue('done');

    await page.reload();

    await expect(page.getByRole('combobox')).toHaveValue('done');
    await expect(page).toHaveURL(/status=done/);
  });

  test('tenta uma transição inválida e vê a mensagem de negócio na tela', async ({ page, request }) => {
    const createResponse = await request.post('http://localhost:3000/service-orders', {
      data: {
        customerId: 'cus_01',
        title: `OS para teste de transição inválida ${Date.now()}`,
        description: 'Criada via API para teste e2e',
        priority: 'low',
      },
    });
    const created = await createResponse.json();

    await request.patch(`http://localhost:3000/service-orders/${created.id}/status`, {
      data: { status: 'open' },
    });

    await page.goto(`/service-orders/${created.id}`);
    await page.getByRole('button', { name: 'Alterar status' }).click();

    await request.patch(`http://localhost:3000/service-orders/${created.id}/status`, {
      data: { status: 'cancelled' },
    });

    await page.getByRole('button', { name: 'Em andamento' }).click();
    await page.getByRole('button', { name: 'Confirmar' }).click();

    await expect(page.getByText(/Não é possível mudar de 'cancelled'/)).toBeVisible();
  });

  test('executa uma transição válida e vê a tela atualizar', async ({ page, request }) => {
    const createResponse = await request.post('http://localhost:3000/service-orders', {
      data: {
        customerId: 'cus_01',
        title: `OS para teste de transição válida ${Date.now()}`,
        description: 'Criada via API para teste e2e',
        priority: 'low',
      },
    });
    const created = await createResponse.json();

    await page.goto(`/service-orders/${created.id}`);
    await expect(page.getByText('Rascunho')).toBeVisible();

    await page.getByRole('button', { name: 'Alterar status' }).click();
    await page.getByRole('button', { name: 'Aberta' }).click();
    await page.getByRole('button', { name: 'Confirmar' }).click();

    await expect(page.getByText('Aberta')).toBeVisible();
  });

  test('adiciona um item e vê o total mudar', async ({ page, request }) => {
    const createResponse = await request.post('http://localhost:3000/service-orders', {
      data: {
        customerId: 'cus_01',
        title: `OS para teste de item ${Date.now()}`,
        description: 'Criada via API para teste e2e',
        priority: 'low',
      },
    });
    const created = await createResponse.json();

    await page.goto(`/service-orders/${created.id}`);
    await expect(page.getByText('R$ 0,00')).toBeVisible();

    await page.getByRole('button', { name: '+ Adicionar item' }).click();
    await page.getByLabel('Descrição').fill('Item de teste e2e');
    await page.getByLabel('Quantidade').fill('2');
    await page.getByLabel('Preço unitário (R$)').fill('50,00');
    await page.getByRole('button', { name: 'Adicionar' }).click();

    await expect(page.getByText('R$ 100,00').first()).toBeVisible();
  });
});