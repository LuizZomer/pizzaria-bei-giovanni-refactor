import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  IFinanceRepository,
  UpdateFinanceData,
} from '../../domain/repositories/finance.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class UpdateFinanceUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.FINANCE_REPOSITORY)
    private readonly financeRepo: IFinanceRepository,
  ) {}

  async execute(id: string, data: UpdateFinanceData, userId?: string) {
    const exists = await this.financeRepo.count(id);
    if (!exists) throw new NotFoundException('Id de conta não encontrado!');
    await this.financeRepo.update(id, data, userId);
    return { message: 'Erfolgreich aktualisiert!' };
  }
}
