import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { db } from '../db';
import { serviceOrders, customers } from '../db/schema';
import { eq, ilike, and, count, SQL } from 'drizzle-orm';
import { CreateServiceOrderDto } from './dto/create-service-order.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { isValidTransition, Status } from '@softilux/shared';
import { serviceOrderItems } from '../db/schema';
import { AddItemDto } from './dto/add-item.dto';

@Injectable()
export class ServiceOrdersService {
  
  async create(dto: CreateServiceOrderDto) {
    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, dto.customerId),
    });

    if (!customer) {
      throw new NotFoundException(`Cliente ${dto.customerId} não encontrado`);
    }

    if (!customer.active) {
      throw new BadRequestException('Não é possível criar uma OS para um cliente inativo');
    }

    const [{ total: existingCount }] = await db.select({ total: count() }).from(serviceOrders);
    const nextNumber = existingCount + 1;
    const id = `os_${String(nextNumber).padStart(4, '0')}`;
    const code = `OS-2026-${String(nextNumber).padStart(4, '0')}`;

    const [newOrder] = await db
      .insert(serviceOrders)
      .values({
        id,
        code,
        customerId: dto.customerId,
        title: dto.title,
        description: dto.description,
        priority: dto.priority as any,
        status: 'draft',
        openedAt: new Date().toISOString(),
        scheduledFor: dto.scheduledFor ?? null,
        totalInCents: 0,
      })
      .returning();

    return newOrder;
  }

  async updateStatus(id: string, newStatus: Status) {
  const order = await db.query.serviceOrders.findFirst({
    where: eq(serviceOrders.id, id),
    with: { items: true },
  });

  if (!order) {
    throw new NotFoundException(`Ordem de serviço ${id} não encontrada`);
  }

  const currentStatus = order.status as Status;

  // R1 — só as transições da tabela são válidas
  if (!isValidTransition(currentStatus, newStatus)) {
    throw new ConflictException(
      `Não é possível mudar de '${currentStatus}' para '${newStatus}'`,
    );
  }

  // R2 — sair de draft exige customerId + cliente ativo
  if (newStatus === 'open') {
    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, order.customerId),
    });
    if (!customer?.active) {
      throw new ConflictException('Cliente inativo: não é possível abrir esta OS');
    }
  }

  // R3 — entrar em in_progress exige técnico atribuído
  if (newStatus === 'in_progress' && !order.technicianId) {
    throw new ConflictException('Não é possível iniciar sem um técnico atribuído');
  }

  // R4 — entrar em done exige itens
  if (newStatus === 'done' && order.items.length === 0) {
    throw new ConflictException('Não é possível concluir uma OS sem itens');
  }

  // R5 — closedAt preenchido em status terminal
  const isTerminal = newStatus === 'done' || newStatus === 'cancelled';
  const closedAt = isTerminal ? new Date().toISOString() : null;

  const [updated] = await db
    .update(serviceOrders)
    .set({ status: newStatus, closedAt })
    .where(eq(serviceOrders.id, id))
    .returning();

  return updated;
}

  async findAll(page: number, limit: number, status?: string, search?: string) {
    const conditions: SQL[] = [];

    if (status) {
      conditions.push(eq(serviceOrders.status, status as any));
    }

    if (search) {
      conditions.push(ilike(serviceOrders.title, `%${search}%`));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const offset = (page - 1) * limit;

    const [data, [{ total }]] = await Promise.all([
      db.query.serviceOrders.findMany({
        where: whereClause,
        with: { customer: true, technician: true, items: true },
        limit,
        offset,
      }),
      db.select({ total: count() }).from(serviceOrders).where(whereClause),
    ]);

    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const order = await db.query.serviceOrders.findFirst({
      where: eq(serviceOrders.id, id),
      with: {
        customer: true,
        technician: true,
        items: true,
      },
    });

    if (!order) {
      throw new NotFoundException(`Ordem de serviço ${id} não encontrada`);
    }

    return order;
  }

  async addItem(id: string, dto: AddItemDto) {
  const order = await db.query.serviceOrders.findFirst({
    where: eq(serviceOrders.id, id),
  });

  if (!order) {
    throw new NotFoundException(`Ordem de serviço ${id} não encontrada`);
  }

  // R6 — OS em status terminal é imutável
  if (order.status === 'done' || order.status === 'cancelled') {
    throw new ConflictException(
      `Não é possível adicionar itens a uma OS em status '${order.status}'`,
    );
  }

  await db.insert(serviceOrderItems).values({
    serviceOrderId: id,
    description: dto.description,
    quantity: dto.quantity,
    unitPriceInCents: dto.unitPriceInCents,
  });

  const allItems = await db.query.serviceOrderItems.findMany({
    where: eq(serviceOrderItems.serviceOrderId, id),
  });

  const newTotal = allItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceInCents,
    0,
  );

  const [updated] = await db
    .update(serviceOrders)
    .set({ totalInCents: newTotal })
    .where(eq(serviceOrders.id, id))
    .returning();

  return updated;
}

}