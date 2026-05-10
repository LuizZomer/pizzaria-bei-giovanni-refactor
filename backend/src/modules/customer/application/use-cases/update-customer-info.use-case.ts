import { Inject, Injectable } from '@nestjs/common';
import { ICustomerRepository } from '../../domain/repositories/customer.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class UpdateCustomerInfoUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
  ) {}

  async execute(id: string, { email, password }: { email?: string; password?: string }) {
    await this.customerRepo.update(id, { email, password });
    return { message: 'Erfolgreich aktualisiert!' };
  }
}
