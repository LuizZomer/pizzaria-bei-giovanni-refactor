import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { IUserRepository } from 'src/domain/repositories/user.repository.interface';
import { User } from 'src/domain/entities/user.entity';

export interface FindAllUsersInput {
  page: number;
  take: number;
  search?: string;
  role?: string;
}

export interface FindAllUsersOutput {
  users: User[];
  usersCount: number;
}

@Injectable()
export class FindAllUsersUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
  ) {}

  async execute(input: FindAllUsersInput): Promise<FindAllUsersOutput> {
    if (input.page < 1)
      throw new BadRequestException('Seite muss größer als Null sein');

    return this.userRepo.findAll({
      page: input.page,
      take: input.take,
      search: input.search,
      role: input.role,
    });
  }
}
