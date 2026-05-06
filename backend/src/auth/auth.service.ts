import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { loginUserDTO } from './dto/login-user.dto copy';
import { loginCustomerDTO } from './dto/login-customer';
import { customerRegisterDTO } from './dto/customer-register.dto';
import { LoginUserUseCase } from 'src/application/use-cases/auth/login-user.use-case';
import { LoginCustomerUseCase } from 'src/application/use-cases/auth/login-customer.use-case';
import { RegisterCustomerUseCase } from 'src/application/use-cases/auth/register-customer.use-case';

@Injectable()
export class AuthService {
  private readonly user = {
    issuer: 'userLogin',
    audience: 'user',
  };

  private readonly customer = {
    issuer: 'customerLogin',
    audience: 'customer',
  };

  constructor(
    private readonly jwtService: JwtService,
    private readonly loginUserUseCase: LoginUserUseCase,
    private readonly loginCustomerUseCase: LoginCustomerUseCase,
    private readonly registerCustomerUseCase: RegisterCustomerUseCase,
  ) {}

  checkUserToken(token: string) {
    try {
      return this.jwtService.verify(token, {
        issuer: this.user.issuer,
        audience: this.user.audience,
      });
    } catch (e) {
      throw new BadRequestException(e);
    }
  }

  isValidUserToken(token: string) {
    try {
      this.checkUserToken(token);
      return true;
    } catch {
      return false;
    }
  }

  checkCustomerToken(token: string) {
    try {
      return this.jwtService.verify(token, {
        issuer: this.customer.issuer,
        audience: this.customer.audience,
      });
    } catch (e) {
      throw new BadRequestException(e);
    }
  }

  isValidCustomerToken(token: string) {
    try {
      this.checkCustomerToken(token);
      return true;
    } catch {
      return false;
    }
  }

  async userLogin({ password, username }: loginUserDTO) {
    return this.loginUserUseCase.execute({ username, password });
  }

  async customerLogin({ email, password }: loginCustomerDTO) {
    return this.loginCustomerUseCase.execute({ email, password });
  }

  async customerRegister(customer: customerRegisterDTO) {
    return this.registerCustomerUseCase.execute(customer);
  }
}
