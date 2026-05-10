import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ICustomerRepository } from '../../../customer/domain/repositories/customer.repository.interface';
import { IPasswordHasher } from '../../../../shared/domain/services/password-hasher.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class RegisterCustomerUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute({
    fullName,
    email,
    password,
    idnr,
  }: {
    fullName: string;
    email: string;
    password: string;
    idnr: string;
  }) {
    const existing = await this.customerRepo.findByEmail(email);
    if (existing) throw new BadRequestException('Vorhandene E-Mail');

    const hashedPassword = await this.passwordHasher.hash(password);

    await this.customerRepo.create({
      fullName,
      email,
      password: hashedPassword,
      idnr,
      loyalty_points: 0,
      status: true,
    });

    return { message: 'Erfolgreich erstellt!' };
  }
}
