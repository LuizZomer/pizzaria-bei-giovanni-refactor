import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserUseCase } from 'src/application/use-cases/user/create-user.use-case';
import { FindAllUsersUseCase } from 'src/application/use-cases/user/find-all-users.use-case';
import { FindOneUserUseCase } from 'src/application/use-cases/user/find-one-user.use-case';
import { UpdateUserUseCase } from 'src/application/use-cases/user/update-user.use-case';
import { DeleteUserUseCase } from 'src/application/use-cases/user/delete-user.use-case';

interface IFindAllUser {
  page: number;
  take: number;
  search?: string;
  role?: string;
}

@Injectable()
export class UserService {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findAllUsersUseCase: FindAllUsersUseCase,
    private readonly findOneUserUseCase: FindOneUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  async create(dto: CreateUserDto) {
    return this.createUserUseCase.execute(dto);
  }

  async findAll({ page, take, search, role }: IFindAllUser) {
    return this.findAllUsersUseCase.execute({ page, take, search, role });
  }

  async findOne(id: string) {
    return this.findOneUserUseCase.execute(id);
  }

  async update(id: string, dto: UpdateUserDto) {
    return this.updateUserUseCase.execute(id, dto);
  }

  async remove(id: string, userId: string) {
    return this.deleteUserUseCase.execute(id, userId);
  }
}
