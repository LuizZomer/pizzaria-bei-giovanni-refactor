import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IFinanceRepository } from '../../../domain/repositories/finance.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';

@Injectable()
export class DeleteFinanceUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.FINANCE_REPOSITORY)
    private readonly financeRepo: IFinanceRepository,
  ) {}

  async execute(id: string) {
    const exists = await this.financeRepo.count(id);
    if (!exists) throw new NotFoundException('Id de conta não encontrado!');
    await this.financeRepo.delete(id);
    return { message: 'Erfolgreich gelöscht!' };
  }
}
