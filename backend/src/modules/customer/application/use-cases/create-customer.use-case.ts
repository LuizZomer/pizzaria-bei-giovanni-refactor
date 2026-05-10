import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  ICustomerRepository,
  CreateCustomerData,
} from '../../domain/repositories/customer.repository.interface';
import { IPasswordHasher } from '../../../../shared/domain/services/password-hasher.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class CreateCustomerUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(data: CreateCustomerData) {
    const existing = await this.customerRepo.findByEmail(data.email);
    if (existing) throw new BadRequestException('Vorhandene E-Mail');

    const hashedPassword = await this.passwordHasher.hash(data.password);

    await this.customerRepo.create({ ...data, password: hashedPassword });

    return { message: 'Erfolgreich erstellt!' };
  }
}
