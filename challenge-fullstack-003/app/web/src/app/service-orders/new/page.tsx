import type { Customer } from '@softilux/shared';
import { NewServiceOrderForm } from './new-service-order-form';
import Link from 'next/link';

export default async function NewServiceOrderPage() {
  const response = await fetch('http://localhost:3000/customers', {
    cache: 'no-store',
  });
  const customers: Customer[] = await response.json();

  const activeCustomers = customers.filter((customer) => customer.active);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
        
      <Link
      href="/service-orders"
      className="mb-4 inline-block text-sm text-slate-600 hover:text-slate-900"
      >
        ← Voltar para a listagem
      </Link>
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Nova Ordem de Serviço</h1>
      <NewServiceOrderForm customers={activeCustomers} />
    </div>
  );
}