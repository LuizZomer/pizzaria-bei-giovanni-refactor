import {
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ICustomerRepository } from '../../../customer/domain/repositories/customer.repository.interface';
import { IPasswordHasher } from '../../../../shared/domain/services/password-hasher.interface';
import { IJwtService } from '../../../../shared/domain/services/jwt.service.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

const ctx = 'login-customer.use-case';

@Injectable()
export class LoginCustomerUseCase {
  private readonly logger = new Logger(ctx);

  constructor(
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(INJECTION_TOKENS.JWT_SERVICE)
    private readonly jwtService: IJwtService,
  ) {}

  async execute({ email, password }: { email: string; password: string }) {
    this.logger.log(`Login attempt with payload: ${JSON.stringify({ email })}`);
    const customer = await this.customerRepo.findByEmail(email);
    if (!customer) throw new NotFoundException('E-Mail und/oder Passwort falsch!');

    if (!customer.status)
      throw new ForbiddenException('Keine Berechtigung zum Zugriff auf das System!');

    const isMatch = await this.passwordHasher.compare(password, customer.password ?? '');
    if (!isMatch) throw new UnauthorizedException('E-Mail und/oder Passwort falsch!');

    return {
      accessToken: this.jwtService.signCustomer({
        id: customer.id,
        email: customer.email,
        name: customer.fullName,
      }),
    };
  }
}
