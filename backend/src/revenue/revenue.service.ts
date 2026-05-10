import { Injectable } from '@nestjs/common';
import { FindAllRevenueUseCase } from 'src/application/use-cases/revenue/find-all-revenue.use-case';
import {
  PayRevenueUseCase,
  PayRevenueInput,
} from 'src/application/use-cases/revenue/pay-revenue.use-case';
import { DeleteRevenueUseCase } from 'src/application/use-cases/revenue/delete-revenue.use-case';

@Injectable()
export class RevenueService {
  constructor(
    private readonly findAllRevenueUseCase: FindAllRevenueUseCase,
    private readonly payRevenueUseCase: PayRevenueUseCase,
    private readonly deleteRevenueUseCase: DeleteRevenueUseCase,
  ) {}

  async findAllRevenue() {
    return this.findAllRevenueUseCase.execute();
  }

  async payRevenue(input: PayRevenueInput) {
    return this.payRevenueUseCase.execute(input);
  }

  async delete(id: string) {
    return this.deleteRevenueUseCase.execute(id);
  }
}
