import { Inject, Injectable } from '@nestjs/common';
import { IFinanceRepository } from '../../../domain/repositories/finance.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';
import { Finance } from '../../../domain/entities/finance.entity';

@Injectable()
export class GeneralIncomeCalcUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.FINANCE_REPOSITORY)
    private readonly financeRepo: IFinanceRepository,
  ) {}

  async execute(params: { initialDate?: string; finalDate?: string }) {
    const allFinances = await this.financeRepo.findAllForCalc(params);
    const income = this.calcIncome(allFinances);
    const expectedIncome = this.calcIncomeExpected(allFinances);
    return { income, expectedIncome };
  }

  private calcIncome(finances: Finance[]) {
    let positive = 0;
    let negative = 0;
    finances.forEach((finance) => {
      if (finance.type === 'payable' && finance.status) negative += finance.value;
      if (finance.type === 'receivable' && finance.status) positive += finance.value;
    });
    return positive - negative;
  }

  private calcIncomeExpected(finances: Finance[]) {
    let positive = 0;
    let negative = 0;
    finances.forEach((finance) => {
      if (finance.type === 'payable') negative += finance.value;
      if (finance.type === 'receivable') positive += finance.value;
    });
    return positive - negative;
  }
}
