'use server';

interface CreateResult {
  success: boolean;
  id?: string;
  error?: string;
}

interface CreatePayload {
  customerId: string;
  title: string;
  description: string;
  priority: string;
  scheduledFor?: string;
}

export async function createServiceOrder(payload: CreatePayload): Promise<CreateResult> {
  const response = await fetch('http://localhost:3000/service-orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.json();
    return { success: false, error: body.message ?? 'Não foi possível criar a OS.' };
  }

  const created = await response.json();
  return { success: true, id: created.id };
}