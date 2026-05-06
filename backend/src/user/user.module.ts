import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { AuthModule } from 'src/auth/auth.module';
import { PrismaModule } from 'src/prisma/prisma.module';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { PrismaUserRepository } from 'src/infrastructure/prisma/repositories/prisma-user.repository';
import { BcryptPasswordHasher } from 'src/infrastructure/services/bcrypt-password-hasher.service';
import { CreateUserUseCase } from 'src/application/use-cases/user/create-user.use-case';
import { FindAllUsersUseCase } from 'src/application/use-cases/user/find-all-users.use-case';
import { FindOneUserUseCase } from 'src/application/use-cases/user/find-one-user.use-case';
import { UpdateUserUseCase } from 'src/application/use-cases/user/update-user.use-case';
import { DeleteUserUseCase } from 'src/application/use-cases/user/delete-user.use-case';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [UserController],
  providers: [
    UserService,
    PrismaUserRepository,
    BcryptPasswordHasher,
    { provide: INJECTION_TOKENS.USER_REPOSITORY, useExisting: PrismaUserRepository },
    { provide: INJECTION_TOKENS.PASSWORD_HASHER, useExisting: BcryptPasswordHasher },
    CreateUserUseCase,
    FindAllUsersUseCase,
    FindOneUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
  ],
  exports: [UserService],
})
export class UserModule {}
