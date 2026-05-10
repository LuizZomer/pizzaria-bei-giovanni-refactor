import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { NestJwtService } from '../../infrastructure/services/nest-jwt.service';
import { BcryptPasswordHasher } from '../../infrastructure/services/bcrypt-password-hasher';
import { PrismaUserRepository } from '../../infrastructure/prisma/repositories/prisma-user.repository';
import { PrismaCustomerRepository } from '../../infrastructure/prisma/repositories/prisma-customer.repository';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { LoginUserUseCase } from '../../application/use-cases/auth/login-user.use-case';
import { LoginCustomerUseCase } from '../../application/use-cases/auth/login-customer.use-case';
import { RegisterCustomerUseCase } from '../../application/use-cases/auth/register-customer.use-case';
import { AuthController } from '../controllers/auth/auth.controller';

@Module({
  imports: [
    JwtModule.register({
      secret: 'sdnfkjdsfkjdhsjkfhsdkjfhsdkjfhkjdsfhkjdsfkjdsfhdskjfh',
    }),
  ],
  providers: [
    { provide: INJECTION_TOKENS.USER_REPOSITORY, useClass: PrismaUserRepository },
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    { provide: INJECTION_TOKENS.JWT_SERVICE, useClass: NestJwtService },
    { provide: INJECTION_TOKENS.PASSWORD_HASHER, useClass: BcryptPasswordHasher },
    LoginUserUseCase,
    LoginCustomerUseCase,
    RegisterCustomerUseCase,
  ],
  controllers: [AuthController],
})
export class AuthModule {}
