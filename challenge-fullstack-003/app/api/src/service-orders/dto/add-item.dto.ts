import { IsString, IsNotEmpty, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddItemDto {
  @ApiProperty({ example: 'Substituição de válvula hidráulica' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ example: 2, minimum: 1 })
  @IsInt()
  @Min(1)
  quantity!: number;

  @ApiProperty({ example: 15000, minimum: 0, description: 'Preço unitário em centavos' })
  @IsInt()
  @Min(0)
  unitPriceInCents!: number;
}