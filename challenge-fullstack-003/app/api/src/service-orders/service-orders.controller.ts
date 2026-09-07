import { Controller, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { ServiceOrdersService } from './service-orders.service';
import { CreateServiceOrderDto } from './dto/create-service-order.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { Status } from '@softilux/shared';
import { AddItemDto } from './dto/add-item.dto';

@Controller('service-orders')
export class ServiceOrdersController {
  constructor(private readonly serviceOrdersService: ServiceOrdersService) {}

  @Post()
  create(@Body() dto: CreateServiceOrderDto) {
    return this.serviceOrdersService.create(dto);
  }

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = 10;

    return this.serviceOrdersService.findAll(pageNumber, limitNumber, status, search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.serviceOrdersService.findOne(id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
  return this.serviceOrdersService.updateStatus(id, dto.status as Status);
}

  @Post(':id/items')
  addItem(@Param('id') id: string, @Body() dto: AddItemDto) {
  return this.serviceOrdersService.addItem(id, dto);
}

}