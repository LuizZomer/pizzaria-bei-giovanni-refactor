import { Module } from '@nestjs/common';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { PrismaRevenueRepository } from './infrastructure/repositories/prisma-revenue.repository';
import { FindAllRevenueUseCase } from './application/use-cases/find-all-revenue.use-case';
import { PayRevenueUseCase } from './application/use-cases/pay-revenue.use-case';
import { DeleteRevenueUseCase } from './application/use-cases/delete-revenue.use-case';
import { RevenueController } from './presentation/controllers/revenue.controller';
import { CustomerModule } from '../customer/customer.module';
import { FinanceModule } from '../finance/finance.module';

@Module({
  imports: [CustomerModule, FinanceModule],
  providers: [
    { provide: INJECTION_TOKENS.REVENUE_REPOSITORY, useClass: PrismaRevenueRepository },
    FindAllRevenueUseCase,
    PayRevenueUseCase,
    DeleteRevenueUseCase,
  ],
  controllers: [RevenueController],
  exports: [
    { provide: INJECTION_TOKENS.REVENUE_REPOSITORY, useClass: PrismaRevenueRepository },
  ],
})
export class RevenueModule {}
