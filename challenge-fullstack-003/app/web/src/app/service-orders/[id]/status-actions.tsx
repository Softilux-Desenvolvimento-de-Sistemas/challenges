'use client';

import { useState, useTransition } from 'react';
import { STATUS_TRANSITIONS, type Status } from '@softilux/shared';
import { transitionStatus } from './actions';

const STATUS_LABELS: Record<Status, string> = {
  draft: 'Rascunho',
  open: 'Aberta',
  in_progress: 'Em andamento',
  blocked: 'Bloqueada',
  done: 'Concluída',
  cancelled: 'Cancelada',
};

type ViewState = 'idle' | 'choosing' | 'confirming';

export function StatusActions({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: Status;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewState>('idle');
  const [pendingStatus, setPendingStatus] = useState<Status | null>(null);

  const availableTransitions = STATUS_TRANSITIONS[currentStatus];

  function handleChoose(status: Status) {
    setPendingStatus(status);
    setView('confirming');
  }

  function handleConfirm() {
    if (!pendingStatus) return;
    setError(null);
    startTransition(async () => {
      const result = await transitionStatus(orderId, pendingStatus);
      if (!result.success) {
        setError(result.error ?? 'Erro desconhecido.');
      }
      setPendingStatus(null);
      setView('idle');
    });
  }

  function handleCancel() {
    setPendingStatus(null);
    setView('idle');
  }

  if (availableTransitions.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Esta OS está em um status final, sem transições disponíveis.
      </p>
    );
  }

  if (view === 'confirming' && pendingStatus) {
    return (
      <div className="flex items-center justify-center gap-3 rounded-md bg-slate-50 px-3 py-2">
        <span className="text-sm text-slate-700">
          Mudar para <strong>{STATUS_LABELS[pendingStatus]}</strong>?
        </span>
        <button
          onClick={handleConfirm}
          disabled={isPending}
          className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isPending ? 'Confirmando...' : 'Confirmar'}
        </button>
        <button
          onClick={handleCancel}
          disabled={isPending}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
    );
  }

  if (view === 'choosing') {
    return (
      <div>
        <p className="mb-2 text-sm text-slate-600">Escolha o novo status:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {availableTransitions.map((status) => (
            <button
              key={status}
              onClick={() => handleChoose(status)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {STATUS_LABELS[status]}
            </button>
          ))}
          <button
            onClick={handleCancel}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-50"
          >
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setView('choosing')}
        className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Alterar status
      </button>
      {error && (
        <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}