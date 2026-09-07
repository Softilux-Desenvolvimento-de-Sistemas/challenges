import { describe, it, expect, beforeAll } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { ServiceOrdersService } from './service-orders.service';
import { ConflictException } from '@nestjs/common';

describe('ServiceOrdersService', () => {
  let service: ServiceOrdersService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ServiceOrdersService],
    }).compile();

    service = module.get<ServiceOrdersService>(ServiceOrdersService);
  });

  describe('updateStatus — transições inválidas (R1)', () => {
    it('não permite transição de "done" para qualquer outro status', async () => {
      await expect(service.updateStatus('os_0002', 'in_progress' as any)).rejects.toThrow(
        ConflictException,
      );
    });

    it('não permite transição de "cancelled" para qualquer outro status', async () => {
      await expect(service.updateStatus('os_0013', 'open' as any)).rejects.toThrow(
        ConflictException,
      );
    });

    it('não permite pular de "draft" direto para "done"', async () => {
      await expect(service.updateStatus('os_0018', 'done' as any)).rejects.toThrow(
        ConflictException,
      );
    });

    it('não permite pular de "open" direto para "blocked"', async () => {
      await expect(service.updateStatus('os_0003', 'blocked' as any)).rejects.toThrow(
        ConflictException,
      );
    });

    it('não permite transição de "blocked" direto para "done"', async () => {
      await expect(service.updateStatus('os_0006', 'done' as any)).rejects.toThrow(
        ConflictException,
      );
    });
    describe('addItem — recálculo do total', () => {
  it('soma corretamente quantity × unitPriceInCents ao adicionar um item', async () => {
    const before = await service.findOne('os_0021');
    const totalBefore = before.totalInCents;

    const updated = await service.addItem('os_0021', {
      description: 'Item de teste automatizado',
      quantity: 3,
      unitPriceInCents: 1000,
    });

    expect(updated.totalInCents).toBe(totalBefore + 3 * 1000);
  });
});

  describe('findAll — paginação e filtros', () => {
  it('retorna a quantidade certa de itens respeitando o limit', async () => {
    const result = await service.findAll(1, 5);

    expect(result.data.length).toBeLessThanOrEqual(5);
    expect(result.total).toBeGreaterThan(0);
  });

  it('filtra corretamente por status', async () => {
    const result = await service.findAll(1, 100, 'done');

    expect(result.data.every((order) => order.status === 'done')).toBe(true);
  });

  it('retorna array vazio numa página muito além do total, sem erro', async () => {
    const result = await service.findAll(999, 10);

    expect(result.data).toEqual([]);
    expect(result.total).toBeGreaterThan(0);
  });
  });
  });
});