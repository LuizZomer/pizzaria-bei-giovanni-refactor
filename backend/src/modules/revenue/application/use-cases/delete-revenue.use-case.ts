import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IRevenueRepository } from '../../domain/repositories/revenue.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class DeleteRevenueUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.REVENUE_REPOSITORY)
    private readonly revenueRepo: IRevenueRepository,
  ) {}

  async execute(id: string) {
    const count = await this.revenueRepo.count(id);
    if (!count) throw new NotFoundException('Id de pagamento não encontrado!');
    await this.revenueRepo.delete(id);
    return { message: 'Erfolgreich gelöscht!' };
  }
}
