import { Module } from '@nestjs/common';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { PrismaOrderRepository } from './infrastructure/repositories/prisma-order.repository';
import { CreateOrderUseCase } from './application/use-cases/create-order.use-case';
import { FindAllOrdersUseCase } from './application/use-cases/find-all-orders.use-case';
import { OrderGateway } from './presentation/gateways/order.gateway';
import { OrderController } from './presentation/controllers/order.controller';
import { RevenueModule } from '../revenue/revenue.module';
import { FinanceModule } from '../finance/finance.module';

@Module({
  imports: [RevenueModule, FinanceModule],
  providers: [
    { provide: INJECTION_TOKENS.ORDER_REPOSITORY, useClass: PrismaOrderRepository },
    CreateOrderUseCase,
    FindAllOrdersUseCase,
    OrderGateway,
  ],
  controllers: [OrderController],
})
export class OrderModule {}
