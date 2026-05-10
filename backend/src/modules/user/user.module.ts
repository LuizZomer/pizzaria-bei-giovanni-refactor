import { Module } from '@nestjs/common';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { PrismaUserRepository } from './infrastructure/repositories/prisma-user.repository';
import { CreateUserUseCase } from './application/use-cases/create-user.use-case';
import { FindAllUsersUseCase } from './application/use-cases/find-all-users.use-case';
import { FindOneUserUseCase } from './application/use-cases/find-one-user.use-case';
import { UpdateUserUseCase } from './application/use-cases/update-user.use-case';
import { DeleteUserUseCase } from './application/use-cases/delete-user.use-case';
import { UserController } from './presentation/controllers/user.controller';
import { AuthUserGuard } from './presentation/guards/auth-user.guard';
import { RoleGuard } from './presentation/guards/role.guard';

@Module({
  providers: [
    { provide: INJECTION_TOKENS.USER_REPOSITORY, useClass: PrismaUserRepository },
    CreateUserUseCase,
    FindAllUsersUseCase,
    FindOneUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    AuthUserGuard,
    RoleGuard,
  ],
  controllers: [UserController],
  exports: [
    { provide: INJECTION_TOKENS.USER_REPOSITORY, useClass: PrismaUserRepository },
    AuthUserGuard,
    RoleGuard,
  ],
})
export class UserModule {}
