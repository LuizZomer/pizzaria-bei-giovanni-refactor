import { Injectable } from '@nestjs/common';
import { FindAllFinanceUseCase } from 'src/application/use-cases/finance/find-all-finance.use-case';
import { CreateFinanceUseCase } from 'src/application/use-cases/finance/create-finance.use-case';
import { UpdateFinanceUseCase } from 'src/application/use-cases/finance/update-finance.use-case';
import { DeleteFinanceUseCase } from 'src/application/use-cases/finance/delete-finance.use-case';
import { GeneralIncomeCalcUseCase } from 'src/application/use-cases/finance/general-income-calc.use-case';
import { FindAllFinanceParams, CreateFinanceData, UpdateFinanceData } from 'src/domain/repositories/finance.repository.interface';

@Injectable()
export class FinanceService {
  constructor(
    private readonly findAllFinanceUseCase: FindAllFinanceUseCase,
    private readonly createFinanceUseCase: CreateFinanceUseCase,
    private readonly updateFinanceUseCase: UpdateFinanceUseCase,
    private readonly deleteFinanceUseCase: DeleteFinanceUseCase,
    private readonly generalIncomeCalcUseCase: GeneralIncomeCalcUseCase,
  ) {}

  async findAllFinance(params: FindAllFinanceParams) {
    return this.findAllFinanceUseCase.execute(params);
  }

  async createFinance(data: CreateFinanceData, userId?: string) {
    return this.createFinanceUseCase.execute(data, userId);
  }

  async updateFinance({
    id,
    finance,
    userId,
  }: {
    id: string;
    finance: UpdateFinanceData;
    userId?: string;
  }) {
    return this.updateFinanceUseCase.execute(id, finance, userId);
  }

  async delete(id: string) {
    return this.deleteFinanceUseCase.execute(id);
  }

  async generalIncomeCalc(params: {
    initialDate?: string;
    finalDate?: string;
  }) {
    return this.generalIncomeCalcUseCase.execute(params);
  }
}
