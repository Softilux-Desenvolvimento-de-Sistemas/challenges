import { IsString, IsNotEmpty, IsIn, IsOptional, IsISO8601 } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

export class CreateServiceOrderDto {
  @ApiProperty({ example: 'cus_01', description: 'ID do cliente' })
  @IsString()
  @IsNotEmpty()
  customerId!: string;

  @ApiProperty({ example: 'Manutenção preventiva em painel elétrico' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'Painel principal apresentou disparo do disjuntor geral.' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ enum: PRIORITIES, example: 'high' })
  @IsIn(PRIORITIES)
  priority!: string;

  @ApiPropertyOptional({ example: '2026-08-10T09:00:00-03:00' })
  @IsOptional()
  @IsISO8601()
  scheduledFor?: string;
}