import { Module } from '@nestjs/common';
import { PrismaUserRepository } from '../../infrastructure/prisma/repositories/prisma-user.repository';
import { BcryptPasswordHasher } from '../../infrastructure/services/bcrypt-password-hasher';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { CreateUserUseCase } from '../../application/use-cases/user/create-user.use-case';
import { FindAllUsersUseCase } from '../../application/use-cases/user/find-all-users.use-case';
import { FindOneUserUseCase } from '../../application/use-cases/user/find-one-user.use-case';
import { UpdateUserUseCase } from '../../application/use-cases/user/update-user.use-case';
import { DeleteUserUseCase } from '../../application/use-cases/user/delete-user.use-case';
import { UserController } from '../controllers/user/user.controller';

@Module({
  providers: [
    { provide: INJECTION_TOKENS.USER_REPOSITORY, useClass: PrismaUserRepository },
    { provide: INJECTION_TOKENS.PASSWORD_HASHER, useClass: BcryptPasswordHasher },
    CreateUserUseCase,
    FindAllUsersUseCase,
    FindOneUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
  ],
  controllers: [UserController],
})
export class UserModule {}
