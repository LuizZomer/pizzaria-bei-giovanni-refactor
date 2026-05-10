import { Module } from '@nestjs/common';
import { LoginUserUseCase } from './application/use-cases/login-user.use-case';
import { LoginCustomerUseCase } from './application/use-cases/login-customer.use-case';
import { RegisterCustomerUseCase } from './application/use-cases/register-customer.use-case';
import { AuthController } from './presentation/controllers/auth.controller';
import { UserModule } from '../user/user.module';
import { CustomerModule } from '../customer/customer.module';

@Module({
  imports: [UserModule, CustomerModule],
  providers: [
    LoginUserUseCase,
    LoginCustomerUseCase,
    RegisterCustomerUseCase,
  ],
  controllers: [AuthController],
})
export class AuthModule {}
