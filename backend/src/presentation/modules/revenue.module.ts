import { Module } from '@nestjs/common';
import { PrismaRevenueRepository } from '../../infrastructure/prisma/repositories/prisma-revenue.repository';
import { PrismaFinanceRepository } from '../../infrastructure/prisma/repositories/prisma-finance.repository';
import { PrismaCustomerRepository } from '../../infrastructure/prisma/repositories/prisma-customer.repository';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { FindAllRevenueUseCase } from '../../application/use-cases/revenue/find-all-revenue.use-case';
import { PayRevenueUseCase } from '../../application/use-cases/revenue/pay-revenue.use-case';
import { DeleteRevenueUseCase } from '../../application/use-cases/revenue/delete-revenue.use-case';
import { RevenueController } from '../controllers/revenue/revenue.controller';

@Module({
  providers: [
    { provide: INJECTION_TOKENS.REVENUE_REPOSITORY, useClass: PrismaRevenueRepository },
    { provide: INJECTION_TOKENS.FINANCE_REPOSITORY, useClass: PrismaFinanceRepository },
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    FindAllRevenueUseCase,
    PayRevenueUseCase,
    DeleteRevenueUseCase,
  ],
  controllers: [RevenueController],
})
export class RevenueModule {}
