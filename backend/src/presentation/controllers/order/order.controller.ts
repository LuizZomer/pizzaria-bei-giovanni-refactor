import { Controller, Get, Query } from '@nestjs/common';
import { FindAllOrdersUseCase } from '../../../application/use-cases/order/find-all-orders.use-case';

@Controller('order')
export class OrderController {
  constructor(
    private readonly findAllOrdersUseCase: FindAllOrdersUseCase,
  ) {}

  @Get()
  async findAllOrder(
    @Query('revenue') revenue: 'true' | 'false',
    @Query('sequence') sequence: 'asc' | 'desc',
  ) {
    return this.findAllOrdersUseCase.execute({ revenue, sequence });
  }
}
