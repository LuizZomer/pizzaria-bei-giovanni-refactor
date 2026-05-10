import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  IUserRepository,
  FindAllUsersParams,
} from '../../../domain/repositories/user.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';

@Injectable()
export class FindAllUsersUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
  ) {}

  async execute(params: FindAllUsersParams) {
    if (params.page < 1)
      throw new BadRequestException('Seite muss größer als Null sein');
    return this.userRepo.findAll(params);
  }
}
