'use server';

import { revalidatePath } from 'next/cache';

interface TransitionResult {
  success: boolean;
  error?: string;
}

export async function transitionStatus(
  orderId: string,
  newStatus: string,
): Promise<TransitionResult> {
  const response = await fetch(`http://localhost:3000/service-orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: newStatus }),
  });

  if (!response.ok) {
    const body = await response.json();
    return { success: false, error: body.message ?? 'Não foi possível atualizar o status.' };
  }

  revalidatePath(`/service-orders/${orderId}`);
  return { success: true };
}

export async function addItem(
  orderId: string,
  item: { description: string; quantity: number; unitPriceInCents: number },
): Promise<TransitionResult> {
  const response = await fetch(`http://localhost:3000/service-orders/${orderId}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });

  if (!response.ok) {
    const body = await response.json();
    return { success: false, error: body.message ?? 'Não foi possível adicionar o item.' };
  }

  revalidatePath(`/service-orders/${orderId}`);
  return { success: true };
}