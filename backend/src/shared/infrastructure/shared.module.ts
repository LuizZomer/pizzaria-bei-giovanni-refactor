import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from './prisma/prisma.service';
import { NestJwtService } from './services/nest-jwt.service';
import { BcryptPasswordHasher } from './services/bcrypt-password-hasher';
import { INJECTION_TOKENS } from '../constants/injection-tokens';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({
      secret: 'sdnfkjdsfkjdhsjkfhsdkjfhsdkjfhkjdsfhkjdsfkjdsfhdskjfh',
    }),
  ],
  providers: [
    PrismaService,
    { provide: INJECTION_TOKENS.JWT_SERVICE, useClass: NestJwtService },
    { provide: INJECTION_TOKENS.PASSWORD_HASHER, useClass: BcryptPasswordHasher },
  ],
  exports: [
    PrismaService,
    INJECTION_TOKENS.JWT_SERVICE,
    INJECTION_TOKENS.PASSWORD_HASHER,
  ],
})
export class SharedModule {}
