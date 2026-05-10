import { Body, Controller, Get, Headers, Inject, Post } from '@nestjs/common';
import { LoginUserUseCase } from '../../../application/use-cases/auth/login-user.use-case';
import { LoginCustomerUseCase } from '../../../application/use-cases/auth/login-customer.use-case';
import { RegisterCustomerUseCase } from '../../../application/use-cases/auth/register-customer.use-case';
import { IJwtService } from '../../../domain/services/jwt.service.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';
import { loginUserDTO } from './dto/login-user.dto';
import { loginCustomerDTO } from './dto/login-customer.dto';
import { customerRegisterDTO } from './dto/customer-register.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUserUseCase: LoginUserUseCase,
    private readonly loginCustomerUseCase: LoginCustomerUseCase,
    private readonly registerCustomerUseCase: RegisterCustomerUseCase,
    @Inject(INJECTION_TOKENS.JWT_SERVICE)
    private readonly jwtService: IJwtService,
  ) {}

  @Post('userLogin')
  async userLogin(@Body() { password, username }: loginUserDTO) {
    return this.loginUserUseCase.execute({ password, username });
  }

  @Get('userCheck')
  async userAuthCheck(@Headers('authorization') tokenWithBearer: string) {
    const token = (tokenWithBearer ?? '').split(' ')[1] ?? '';
    return !!this.jwtService.verifyUser(token);
  }

  @Get('customerCheck')
  async customerAuthCheck(@Headers('authorization') tokenWithBearer: string) {
    const token = (tokenWithBearer ?? '').split(' ')[1] ?? '';
    return !!this.jwtService.verifyCustomer(token);
  }

  @Post('customerLogin')
  async customerLogin(@Body() { email, password }: loginCustomerDTO) {
    return this.loginCustomerUseCase.execute({ email, password });
  }

  @Post('customerRegister')
  async customerRegister(@Body() customer: customerRegisterDTO) {
    return this.registerCustomerUseCase.execute(customer);
  }
}
