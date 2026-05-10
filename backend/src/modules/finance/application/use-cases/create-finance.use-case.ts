import { Inject, Injectable } from '@nestjs/common';
import {
  IFinanceRepository,
  CreateFinanceData,
} from '../../domain/repositories/finance.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class CreateFinanceUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.FINANCE_REPOSITORY)
    private readonly financeRepo: IFinanceRepository,
  ) {}

  async execute(data: CreateFinanceData, userId?: string) {
    await this.financeRepo.create(data, userId);
    return { message: 'Erfolgreich erstellt!' };
  }
}
