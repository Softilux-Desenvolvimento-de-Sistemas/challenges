import Link from 'next/link';

interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  currentSearchParams: Record<string, string | undefined>;
}

export function Pagination({ page, total, limit, currentSearchParams }: PaginationProps) {
  const totalPages = Math.ceil(total / limit);

  function buildHref(targetPage: number) {
    const params = new URLSearchParams();
    if (currentSearchParams.status) params.set('status', currentSearchParams.status);
    if (currentSearchParams.search) params.set('search', currentSearchParams.search);
    params.set('page', String(targetPage));
    return `/service-orders?${params.toString()}`;
  }

  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
      <span>
        Página {page} de {totalPages || 1} ({total} {total === 1 ? 'registro' : 'registros'})
      </span>
      <div className="flex gap-2">
        {hasPrevious ? (
          <Link
            href={buildHref(page - 1)}
            className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
          >
            Anterior
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-md border border-slate-200 px-3 py-1.5 text-slate-300">
            Anterior
          </span>
        )}
        {hasNext ? (
          <Link
            href={buildHref(page + 1)}
            className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
          >
            Próxima
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-md border border-slate-200 px-3 py-1.5 text-slate-300">
            Próxima
          </span>
        )}
      </div>
    </div>
  );
}