import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { NestJwtService } from 'src/infrastructure/services/nest-jwt.service';
import { BcryptPasswordHasher } from 'src/infrastructure/services/bcrypt-password-hasher.service';
import { PrismaUserRepository } from 'src/infrastructure/prisma/repositories/prisma-user.repository';
import { PrismaCustomerRepository } from 'src/infrastructure/prisma/repositories/prisma-customer.repository';
import { LoginUserUseCase } from 'src/application/use-cases/auth/login-user.use-case';
import { LoginCustomerUseCase } from 'src/application/use-cases/auth/login-customer.use-case';
import { RegisterCustomerUseCase } from 'src/application/use-cases/auth/register-customer.use-case';

@Module({
  imports: [
    PrismaModule,
    JwtModule.register({
      secret: 'sdnfkjdsfkjdhsjkfhsdkjfhsdkjfhkjdsfhkjdsfkjdsfhdskjfh',
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    NestJwtService,
    BcryptPasswordHasher,
    PrismaUserRepository,
    PrismaCustomerRepository,
    { provide: INJECTION_TOKENS.JWT_SERVICE, useExisting: NestJwtService },
    { provide: INJECTION_TOKENS.PASSWORD_HASHER, useExisting: BcryptPasswordHasher },
    { provide: INJECTION_TOKENS.USER_REPOSITORY, useExisting: PrismaUserRepository },
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useExisting: PrismaCustomerRepository },
    LoginUserUseCase,
    LoginCustomerUseCase,
    RegisterCustomerUseCase,
  ],
  exports: [AuthService],
})
export class AuthModule {}
