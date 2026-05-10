import { Inject, Injectable } from '@nestjs/common';
import {
  IOrderRepository,
  FindAllOrdersParams,
} from '../../../domain/repositories/order.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';

@Injectable()
export class FindAllOrdersUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.ORDER_REPOSITORY)
    private readonly orderRepo: IOrderRepository,
  ) {}

  async execute(params: FindAllOrdersParams) {
    return this.orderRepo.findAll(params);
  }
}
