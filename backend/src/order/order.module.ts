import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderGateway } from './order.gateway';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrderController } from './order.controller';
import { AuthModule } from 'src/auth/auth.module';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { PrismaOrderRepository } from 'src/infrastructure/prisma/repositories/prisma-order.repository';
import { PrismaRevenueRepository } from 'src/infrastructure/prisma/repositories/prisma-revenue.repository';
import { PrismaFinanceRepository } from 'src/infrastructure/prisma/repositories/prisma-finance.repository';
import { CreateOrderUseCase } from 'src/application/use-cases/order/create-order.use-case';
import { FindAllOrdersUseCase } from 'src/application/use-cases/order/find-all-orders.use-case';

@Module({
  imports: [AuthModule],
  providers: [
    PrismaService,
    OrderService,
    OrderGateway,
    { provide: INJECTION_TOKENS.ORDER_REPOSITORY, useClass: PrismaOrderRepository },
    { provide: INJECTION_TOKENS.REVENUE_REPOSITORY, useClass: PrismaRevenueRepository },
    { provide: INJECTION_TOKENS.FINANCE_REPOSITORY, useClass: PrismaFinanceRepository },
    CreateOrderUseCase,
    FindAllOrdersUseCase,
  ],
  controllers: [OrderController],
})
export class OrderModule {}
