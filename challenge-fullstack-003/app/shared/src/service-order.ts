export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type Status =
  'draft' | 'open' | 'in_progress' | 'blocked' | 'done' | 'cancelled';

export interface ServiceOrderItem {
  id: number;
  description: string;
  quantity: number;
  unitPriceInCents: number;
}

export interface ServiceOrder {
  id: string;
  code: string;
  customerId: string;
  technicianId: string | null;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  openedAt: string;
  scheduledFor: string | null;
  closedAt: string | null;
  items: ServiceOrderItem[];
  totalInCents: number;
}