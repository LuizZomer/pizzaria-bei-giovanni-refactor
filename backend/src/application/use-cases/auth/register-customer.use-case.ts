import { Inject, Injectable } from '@nestjs/common';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { ICustomerRepository } from 'src/domain/repositories/customer.repository.interface';
import { IPasswordHasher } from 'src/domain/services/password-hasher.interface';
import { messageGenerator } from 'src/utils/function';

export interface RegisterCustomerInput {
  fullName: string;
  email: string;
  password: string;
  idnr: string;
}

@Injectable()
export class RegisterCustomerUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly hasher: IPasswordHasher,
  ) {}

  async execute(input: RegisterCustomerInput): Promise<{ message: string }> {
    const hashedPassword = await this.hasher.hash(input.password);

    await this.customerRepo.create({
      fullName: input.fullName,
      email: input.email,
      password: hashedPassword,
      idnr: input.idnr,
      loyalty_points: 0,
      status: true,
    });

    return messageGenerator('create');
  }
}
