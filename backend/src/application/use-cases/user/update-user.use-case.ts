import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { IUserRepository } from 'src/domain/repositories/user.repository.interface';
import { IPasswordHasher } from 'src/domain/services/password-hasher.interface';
import { messageGenerator } from 'src/utils/function';

export interface UpdateUserInput {
  fullName?: string;
  username?: string;
  password?: string;
  role?: string;
  idnr?: string;
  function?: string;
  workload?: string;
  status?: boolean;
}

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly hasher: IPasswordHasher,
  ) {}

  async execute(
    id: string,
    input: UpdateUserInput,
  ): Promise<{ message: string }> {
    const existing = await this.userRepo.findOne(id);

    if (!existing) throw new NotFoundException('Id não existente');

    const data: UpdateUserInput = { ...input };

    if (input.password) {
      data.password = await this.hasher.hash(input.password);
    }

    await this.userRepo.update(id, data);

    return messageGenerator('update');
  }
}
