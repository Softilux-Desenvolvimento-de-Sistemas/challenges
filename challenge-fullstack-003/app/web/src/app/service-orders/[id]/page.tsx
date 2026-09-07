import { StatusBadge } from '@/components/status-badge';
import { notFound } from 'next/navigation';
import type { ServiceOrder, Customer, Technician } from '@softilux/shared';
import { StatusActions } from './status-actions';
import { AddItemForm } from './add-item-form';
import Link from 'next/link';

interface ServiceOrderDetail extends ServiceOrder {
  customer: Customer;
  technician: Technician | null;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ServiceOrderDetailPage({ params }: PageProps) {
  const { id } = await params;

  const response = await fetch(`http://localhost:3000/service-orders/${id}`, {
    cache: 'no-store',
  });

  if (response.status === 404) {
    notFound();
  }

  const order: ServiceOrderDetail = await response.json();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/service-orders"
        className="mb-4 inline-block text-sm text-slate-600 hover:text-slate-900"
      >
        ← Voltar para a listagem
      </Link>

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{order.code}</h1>
          <p className="text-slate-600">{order.title}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 rounded-lg border border-slate-200 p-4 text-sm">
        <div>
          <p className="text-slate-500">Cliente</p>
          <p className="font-medium text-slate-900">{order.customer.name}</p>
        </div>
        <div>
          <p className="text-slate-500">Técnico</p>
          <p className="font-medium text-slate-900">
            {order.technician ? order.technician.name : 'Não atribuído'}
          </p>
        </div>
        <div>
          <p className="text-slate-500">Prioridade</p>
          <p className="font-medium text-slate-900">{order.priority}</p>
        </div>
        <div>
          <p className="text-slate-500">Total</p>
          <p className="font-medium text-slate-900">
            {(order.totalInCents / 100).toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </p>
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-slate-200 p-4 text-center">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Transição de status</h2>
        <StatusActions orderId={order.id} currentStatus={order.status} />
      </div>

      <div className="rounded-lg border border-slate-200 p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Itens</h2>
        {order.items.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhum item adicionado ainda.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between py-2">
                <span className="text-slate-700">
                  {item.description} × {item.quantity}
                </span>
                <span className="text-slate-900">
                  {((item.quantity * item.unitPriceInCents) / 100).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
        <AddItemForm orderId={order.id} />
      </div>
    </div>
  );
}