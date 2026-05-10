import { Module } from '@nestjs/common';
import { RevenueService } from './revenue.service';
import { RevenueController } from './revenue.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { PrismaRevenueRepository } from 'src/infrastructure/prisma/repositories/prisma-revenue.repository';
import { PrismaFinanceRepository } from 'src/infrastructure/prisma/repositories/prisma-finance.repository';
import { PrismaCustomerRepository } from 'src/infrastructure/prisma/repositories/prisma-customer.repository';
import { FindAllRevenueUseCase } from 'src/application/use-cases/revenue/find-all-revenue.use-case';
import { PayRevenueUseCase } from 'src/application/use-cases/revenue/pay-revenue.use-case';
import { DeleteRevenueUseCase } from 'src/application/use-cases/revenue/delete-revenue.use-case';

@Module({
  controllers: [RevenueController],
  providers: [
    PrismaService,
    RevenueService,
    { provide: INJECTION_TOKENS.REVENUE_REPOSITORY, useClass: PrismaRevenueRepository },
    { provide: INJECTION_TOKENS.FINANCE_REPOSITORY, useClass: PrismaFinanceRepository },
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    FindAllRevenueUseCase,
    PayRevenueUseCase,
    DeleteRevenueUseCase,
  ],
})
export class RevenueModule {}
