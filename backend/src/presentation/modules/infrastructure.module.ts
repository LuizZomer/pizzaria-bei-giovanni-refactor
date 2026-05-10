import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { NestJwtService } from '../../infrastructure/services/nest-jwt.service';
import { BcryptPasswordHasher } from '../../infrastructure/services/bcrypt-password-hasher';
import { PrismaUserRepository } from '../../infrastructure/prisma/repositories/prisma-user.repository';
import { PrismaCustomerRepository } from '../../infrastructure/prisma/repositories/prisma-customer.repository';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { AuthUserGuard } from '../guards/auth-user.guard';
import { AuthCustomerGuard } from '../guards/auth-customer.guard';
import { RoleGuard } from '../guards/role.guard';

@Global()
@Module({
  imports: [
    JwtModule.register({
      secret: 'sdnfkjdsfkjdhsjkfhsdkjfhsdkjfhkjdsfhkjdsfkjdsfhdskjfh',
    }),
  ],
  providers: [
    PrismaService,
    { provide: INJECTION_TOKENS.JWT_SERVICE, useClass: NestJwtService },
    { provide: INJECTION_TOKENS.PASSWORD_HASHER, useClass: BcryptPasswordHasher },
    { provide: INJECTION_TOKENS.USER_REPOSITORY, useClass: PrismaUserRepository },
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    AuthUserGuard,
    AuthCustomerGuard,
    RoleGuard,
  ],
  exports: [
    PrismaService,
    INJECTION_TOKENS.JWT_SERVICE,
    INJECTION_TOKENS.PASSWORD_HASHER,
    INJECTION_TOKENS.USER_REPOSITORY,
    INJECTION_TOKENS.CUSTOMER_REPOSITORY,
    AuthUserGuard,
    AuthCustomerGuard,
    RoleGuard,
  ],
})
export class InfrastructureModule {}
