import type { Status } from './service-order';

export const STATUS_TRANSITIONS: Record<Status, Status[]> = {
  draft: ['open', 'cancelled'],
  open: ['in_progress', 'cancelled'],
  in_progress: ['blocked', 'done', 'cancelled'],
  blocked: ['in_progress', 'cancelled'],
  done: [],
  cancelled: [],
};

export function isValidTransition(from: Status, to: Status): boolean {
  return STATUS_TRANSITIONS[from].includes(to);
}