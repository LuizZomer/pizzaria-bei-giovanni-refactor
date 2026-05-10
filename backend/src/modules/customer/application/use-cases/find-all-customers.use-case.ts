import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  ICustomerRepository,
  FindAllCustomersParams,
} from '../../domain/repositories/customer.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class FindAllCustomersUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
  ) {}

  async execute(params: FindAllCustomersParams) {
    if (params.page < 1)
      throw new BadRequestException('Seite muss größer als Null sein');
    return this.customerRepo.findAll(params);
  }
}
