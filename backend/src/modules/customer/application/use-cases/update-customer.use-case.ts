import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ICustomerRepository,
  UpdateCustomerData,
} from '../../domain/repositories/customer.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class UpdateCustomerUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
  ) {}

  async execute(id: string, data: UpdateCustomerData) {
    const customer = await this.customerRepo.findOne(id);
    if (!customer) throw new NotFoundException('Id não existente');
    await this.customerRepo.update(id, data);
    return { message: 'Erfolgreich aktualisiert!' };
  }
}
