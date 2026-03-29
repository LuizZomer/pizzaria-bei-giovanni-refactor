import { Body, Controller, Get, Headers, Logger, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { loginCustomerDTO } from './dto/login-customer';
import { loginUserDTO } from './dto/login-user.dto copy';
import { customerRegisterDTO } from './dto/customer-register.dto';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @Post('userLogin')
  async userLogin(@Body() { password, username }: loginUserDTO) {
    const payload = await this.authService.userLogin({ password, username });

    this.logger.log(
      `User login payload sent to frontend: ${JSON.stringify(payload)}`,
    );

    return payload;
  }

  @Get('userCheck')
  async userAuthCheck(@Headers('authorization') tokenWithBearer: string) {
    const token = tokenWithBearer.split(' ')[1] ?? '';

    return this.authService.isValidUserToken(token);
  }

  @Get('customerCheck')
  async customerAuthCheck(@Headers('authorization') tokenWithBearer: string) {
    const token = tokenWithBearer.split(' ')[1] ?? '';

    return this.authService.isValidCustomerToken(token);
  }

  @Post('customerLogin')
  async customerLogin(@Body() { email, password }: loginCustomerDTO) {
    const payload = await this.authService.customerLogin({ email, password });

    this.logger.log(
      `Customer login payload sent to frontend: ${JSON.stringify(payload)}`,
    );

    return payload;
  }

  @Post('customerRegister')
  async customerRegister(@Body() customer: customerRegisterDTO) {
    return this.authService.customerRegister(customer);
  }
}
