import { IsIn } from 'class-validator';

const STATUSES = ['draft', 'open', 'in_progress', 'blocked', 'done', 'cancelled'];

export class UpdateStatusDto {
  @IsIn(STATUSES)
  status!: string;
}