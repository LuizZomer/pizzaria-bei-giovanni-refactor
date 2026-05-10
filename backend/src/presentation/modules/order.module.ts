import { Module } from '@nestjs/common';
import { PrismaOrderRepository } from '../../infrastructure/prisma/repositories/prisma-order.repository';
import { PrismaRevenueRepository } from '../../infrastructure/prisma/repositories/prisma-revenue.repository';
import { PrismaFinanceRepository } from '../../infrastructure/prisma/repositories/prisma-finance.repository';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { CreateOrderUseCase } from '../../application/use-cases/order/create-order.use-case';
import { FindAllOrdersUseCase } from '../../application/use-cases/order/find-all-orders.use-case';
import { OrderGateway } from '../gateways/order.gateway';
import { OrderController } from '../controllers/order/order.controller';

@Module({
  providers: [
    { provide: INJECTION_TOKENS.ORDER_REPOSITORY, useClass: PrismaOrderRepository },
    { provide: INJECTION_TOKENS.REVENUE_REPOSITORY, useClass: PrismaRevenueRepository },
    { provide: INJECTION_TOKENS.FINANCE_REPOSITORY, useClass: PrismaFinanceRepository },
    CreateOrderUseCase,
    FindAllOrdersUseCase,
    OrderGateway,
  ],
  controllers: [OrderController],
})
export class OrderModule {}
