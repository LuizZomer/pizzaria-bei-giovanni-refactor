import { Module } from '@nestjs/common';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { PrismaFinanceRepository } from './infrastructure/repositories/prisma-finance.repository';
import { FindAllFinanceUseCase } from './application/use-cases/find-all-finance.use-case';
import { CreateFinanceUseCase } from './application/use-cases/create-finance.use-case';
import { UpdateFinanceUseCase } from './application/use-cases/update-finance.use-case';
import { DeleteFinanceUseCase } from './application/use-cases/delete-finance.use-case';
import { GeneralIncomeCalcUseCase } from './application/use-cases/general-income-calc.use-case';
import { FinanceController } from './presentation/controllers/finance.controller';
import { UserModule } from '../user/user.module';

@Module({
  imports: [UserModule],
  providers: [
    { provide: INJECTION_TOKENS.FINANCE_REPOSITORY, useClass: PrismaFinanceRepository },
    FindAllFinanceUseCase,
    CreateFinanceUseCase,
    UpdateFinanceUseCase,
    DeleteFinanceUseCase,
    GeneralIncomeCalcUseCase,
  ],
  controllers: [FinanceController],
  exports: [
    { provide: INJECTION_TOKENS.FINANCE_REPOSITORY, useClass: PrismaFinanceRepository },
  ],
})
export class FinanceModule {}
