import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { IUserRepository } from 'src/domain/repositories/user.repository.interface';
import { Role } from 'src/shared/enums/role.enum';
import { messageGenerator } from 'src/utils/function';

@Injectable()
export class DeleteUserUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
  ) {}

  async execute(
    id: string,
    requestingUserId: string,
  ): Promise<{ message: string }> {
    const user = await this.userRepo.findOne(id);

    if (!user) throw new NotFoundException('Id não existente');

    if (user.id === requestingUserId)
      throw new BadRequestException(
        'Sie können Ihr eigenes Konto nicht löschen',
      );

    if (user.role === Role.ADMIN) {
      const adminCount = await this.userRepo.countByRole('admin');
      if (adminCount === 1)
        throw new BadRequestException(
          'Muss mindestens einen Superuser enthalten',
        );
    }

    await this.userRepo.delete(id);

    return messageGenerator('delete');
  }
}
