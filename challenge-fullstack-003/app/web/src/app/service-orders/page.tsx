import Link from 'next/link';
import type { ServiceOrder } from '@softilux/shared';
import { StatusBadge } from '@/components/status-badge';
import { ServiceOrdersFilters } from '@/components/service-orders-filters';
import { Pagination } from '@/components/pagination';

interface ServiceOrdersResponse {
  data: ServiceOrder[];
  total: number;
  page: number;
  limit: number;
}

interface PageProps {
  searchParams: Promise<{
    page?: string;
    status?: string;
    search?: string;
  }>;
}

export default async function ServiceOrdersPage({ searchParams }: PageProps) {
  const params = await searchParams;

  const query = new URLSearchParams();
  if (params.page) query.set('page', params.page);
  if (params.status) query.set('status', params.status);
  if (params.search) query.set('search', params.search);

  const response = await fetch(`http://localhost:3000/service-orders?${query.toString()}`, {
    cache: 'no-store',
  });
  const result: ServiceOrdersResponse = await response.json();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Ordens de Serviço</h1>
        <Link
          href="/service-orders/new"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Nova OS
        </Link>
      </div>
      <ServiceOrdersFilters />
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Código</th>
              <th className="px-4 py-3 font-medium">Título</th>
              <th className="px-4 py-3 font-medium">Cliente</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {result.data.map((order) => (
              <tr key={order.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link
                    href={`/service-orders/${order.id}`}
                    className="font-medium text-slate-900 hover:underline"
                  >
                    {order.code}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-700">{order.title}</td>
                <td className="px-4 py-3 text-slate-500">{order.customerId}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {(order.totalInCents / 100).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

            <Pagination
            page={result.page}
            total={result.total}
            limit={result.limit}
            currentSearchParams={params}
      />
    </div>
  );
}