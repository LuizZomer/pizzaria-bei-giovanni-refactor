import { Module } from '@nestjs/common';
import { PrismaFinanceRepository } from '../../infrastructure/prisma/repositories/prisma-finance.repository';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { FindAllFinanceUseCase } from '../../application/use-cases/finance/find-all-finance.use-case';
import { CreateFinanceUseCase } from '../../application/use-cases/finance/create-finance.use-case';
import { UpdateFinanceUseCase } from '../../application/use-cases/finance/update-finance.use-case';
import { DeleteFinanceUseCase } from '../../application/use-cases/finance/delete-finance.use-case';
import { GeneralIncomeCalcUseCase } from '../../application/use-cases/finance/general-income-calc.use-case';
import { FinanceController } from '../controllers/finance/finance.controller';

@Module({
  providers: [
    { provide: INJECTION_TOKENS.FINANCE_REPOSITORY, useClass: PrismaFinanceRepository },
    FindAllFinanceUseCase,
    CreateFinanceUseCase,
    UpdateFinanceUseCase,
    DeleteFinanceUseCase,
    GeneralIncomeCalcUseCase,
  ],
  controllers: [FinanceController],
})
export class FinanceModule {}
