import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  IFinanceRepository,
  FindAllFinanceParams,
} from '../../domain/repositories/finance.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class FindAllFinanceUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.FINANCE_REPOSITORY)
    private readonly financeRepo: IFinanceRepository,
  ) {}

  async execute(params: FindAllFinanceParams) {
    if (params.page < 1)
      throw new BadRequestException('Seite muss größer als Null sein');
    return this.financeRepo.findAll(params);
  }
}
