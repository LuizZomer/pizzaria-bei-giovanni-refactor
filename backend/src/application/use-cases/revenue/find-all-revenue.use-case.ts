import { Inject, Injectable } from '@nestjs/common';
import { IRevenueRepository } from '../../../domain/repositories/revenue.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';

@Injectable()
export class FindAllRevenueUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.REVENUE_REPOSITORY)
    private readonly revenueRepo: IRevenueRepository,
  ) {}

  async execute() {
    return this.revenueRepo.findAll();
  }
}
