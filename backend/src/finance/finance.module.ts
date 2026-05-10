import { forwardRef, Module } from '@nestjs/common';
import { FinanceController } from './finance.controller';
import { FinanceService } from './finance.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthModule } from 'src/auth/auth.module';
import { UserModule } from 'src/user/user.module';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { PrismaFinanceRepository } from 'src/infrastructure/prisma/repositories/prisma-finance.repository';
import { FindAllFinanceUseCase } from 'src/application/use-cases/finance/find-all-finance.use-case';
import { CreateFinanceUseCase } from 'src/application/use-cases/finance/create-finance.use-case';
import { UpdateFinanceUseCase } from 'src/application/use-cases/finance/update-finance.use-case';
import { DeleteFinanceUseCase } from 'src/application/use-cases/finance/delete-finance.use-case';
import { GeneralIncomeCalcUseCase } from 'src/application/use-cases/finance/general-income-calc.use-case';

@Module({
  imports: [forwardRef(() => AuthModule), forwardRef(() => UserModule)],
  controllers: [FinanceController],
  providers: [
    FinanceService,
    PrismaService,
    { provide: INJECTION_TOKENS.FINANCE_REPOSITORY, useClass: PrismaFinanceRepository },
    FindAllFinanceUseCase,
    CreateFinanceUseCase,
    UpdateFinanceUseCase,
    DeleteFinanceUseCase,
    GeneralIncomeCalcUseCase,
  ],
  exports: [FinanceService],
})
export class FinanceModule {}
