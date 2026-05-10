import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  IUserRepository,
  CreateUserData,
} from '../../domain/repositories/user.repository.interface';
import { IPasswordHasher } from '../../../../shared/domain/services/password-hasher.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(data: CreateUserData) {
    const count = await this.userRepo.countByUsername(data.username);
    if (count > 0) throw new BadRequestException('Vorhandener Benutzername');

    const hashedPassword = await this.passwordHasher.hash(data.password);
    await this.userRepo.create({ ...data, password: hashedPassword });

    return { message: 'Erfolgreich erstellt!' };
  }
}
