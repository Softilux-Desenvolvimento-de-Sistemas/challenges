'use client';

import { useState, useTransition } from 'react';
import { addItem } from './actions';

export function AddItemForm({ orderId }: { orderId: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('');

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const unitPriceInCents = Math.round(parseFloat(unitPrice.replace(',', '.')) * 100);

    startTransition(async () => {
      const result = await addItem(orderId, {
        description,
        quantity: Number(quantity),
        unitPriceInCents,
      });

      if (!result.success) {
        setError(result.error ?? 'Erro desconhecido.');
        return;
      }

      setDescription('');
      setQuantity('1');
      setUnitPrice('');
      setIsOpen(false);
    });
  }

    if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="mt-2 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        + Adicionar item
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-3 rounded-md bg-slate-50 p-3">
      <div>
        <label htmlFor="description" className="mb-1 block text-xs font-medium text-slate-600">
          Descrição
        </label>
        <input
          id="description"
          type="text"
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>

      <div className="flex gap-3">
        <div>
          <label htmlFor="quantity" className="mb-1 block text-xs font-medium text-slate-600">
            Quantidade
          </label>
          <input
            id="quantity"
            type="number"
            min="1"
            step="1"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-24 rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label htmlFor="unitPrice" className="mb-1 block text-xs font-medium text-slate-600">
            Preço unitário (R$)
          </label>
          <input
            id="unitPrice"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            required
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
            className="w-32 rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isPending ? 'Adicionando...' : 'Adicionar'}
        </button>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          disabled={isPending}
          className="rounded-md border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancelar
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </form>
  );
}