import { Injectable } from '@nestjs/common';
import { CreateOrderDTO } from './dto/create-order.dto';
import { CreateOrderUseCase } from 'src/application/use-cases/order/create-order.use-case';

@Injectable()
export class OrderService {
  constructor(private readonly createOrderUseCase: CreateOrderUseCase) {}

  async createOrder(order: CreateOrderDTO) {
    return this.createOrderUseCase.execute(order);
  }
}
