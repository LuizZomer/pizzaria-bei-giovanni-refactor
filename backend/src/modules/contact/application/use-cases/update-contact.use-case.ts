import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  IContactRepository,
  UpdateContactData,
} from '../../domain/repositories/contact.repository.interface';
import { ICustomerRepository } from '../../../customer/domain/repositories/customer.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class UpdateContactUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CONTACT_REPOSITORY)
    private readonly contactRepo: IContactRepository,
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
  ) {}

  async execute(id: string, data: UpdateContactData) {
    if (data.customerId) {
      const customer = await this.customerRepo.findOne(data.customerId);
      if (!customer) throw new NotFoundException('Id não existente');
    }
    await this.contactRepo.update(id, data);
    return { message: 'Erfolgreich aktualisiert!' };
  }
}
