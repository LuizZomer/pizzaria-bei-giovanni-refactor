import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  IUserRepository,
  UpdateUserData,
} from '../../domain/repositories/user.repository.interface';
import { IPasswordHasher } from '../../../../shared/domain/services/password-hasher.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(id: string, data: UpdateUserData) {
    const user = await this.userRepo.findOne(id);
    if (!user) throw new NotFoundException('Id não existente');

    if (data.password) {
      data.password = await this.passwordHasher.hash(data.password);
    }

    await this.userRepo.update(id, data);
    return { message: 'Erfolgreich aktualisiert!' };
  }
}
