import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { ICustomerRepository } from 'src/domain/repositories/customer.repository.interface';
import { IJwtService } from 'src/domain/services/jwt.service.interface';
import { IPasswordHasher } from 'src/domain/services/password-hasher.interface';

export interface LoginCustomerInput {
  email: string;
  password: string;
}

@Injectable()
export class LoginCustomerUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
    @Inject(INJECTION_TOKENS.JWT_SERVICE)
    private readonly jwtService: IJwtService,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly hasher: IPasswordHasher,
  ) {}

  async execute({
    email,
    password,
  }: LoginCustomerInput): Promise<{ accessToken: string }> {
    const customer = await this.customerRepo.findByEmail(email);

    if (!customer)
      throw new NotFoundException('E-Mail und/oder Passwort falsch!');

    if (!customer.status)
      throw new ForbiddenException(
        'Keine Berechtigung zum Zugriff auf das System!',
      );

    if (!(await this.hasher.compare(password, customer.password)))
      throw new UnauthorizedException('E-Mail und/oder Passwort falsch!');

    return {
      accessToken: this.jwtService.signCustomer({
        id: customer.id,
        email: customer.email,
        name: customer.fullName,
      }),
    };
  }
}
