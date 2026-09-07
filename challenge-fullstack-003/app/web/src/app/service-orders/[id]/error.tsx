'use client';

export default function ServiceOrderDetailError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h2 className="mb-2 text-lg font-semibold text-slate-900">
        Não foi possível carregar esta ordem de serviço
      </h2>
      <p className="mb-6 text-sm text-slate-600">
        A API pode estar fora do ar ou demorando para responder. Tente novamente em instantes.
      </p>
      <button
        onClick={reset}
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
      >
        Tentar novamente
      </button>
    </div>
  );
}