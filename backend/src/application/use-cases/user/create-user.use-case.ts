import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { IUserRepository } from 'src/domain/repositories/user.repository.interface';
import { IPasswordHasher } from 'src/domain/services/password-hasher.interface';
import { messageGenerator } from 'src/utils/function';

export interface CreateUserInput {
  fullName: string;
  username: string;
  password: string;
  role: string;
  idnr: string;
  function?: string;
  workload?: string;
  status: boolean;
}

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly hasher: IPasswordHasher,
  ) {}

  async execute(input: CreateUserInput): Promise<{ message: string }> {
    const usernameCount = await this.userRepo.countByUsername(input.username);

    if (usernameCount > 0)
      throw new BadRequestException('Benutzername existiert bereits!');

    const hashedPassword = await this.hasher.hash(input.password);

    await this.userRepo.create({
      fullName: input.fullName,
      username: input.username,
      password: hashedPassword,
      role: input.role,
      idnr: input.idnr,
      function: input.function,
      workload: input.workload,
      status: input.status,
    });

    return messageGenerator('create');
  }
}
