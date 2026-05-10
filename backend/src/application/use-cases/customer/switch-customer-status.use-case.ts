import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ICustomerRepository } from '../../../domain/repositories/customer.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';

@Injectable()
export class SwitchCustomerStatusUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
  ) {}

  async execute(id: string) {
    const customer = await this.customerRepo.findOne(id);
    if (!customer) throw new NotFoundException('Id não existente');

    await this.customerRepo.update(id, { status: !customer.status });
    return { message: 'Erfolgreich aktualisiert!' };
  }
}
