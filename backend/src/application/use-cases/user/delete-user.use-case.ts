import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IUserRepository } from '../../../domain/repositories/user.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';

@Injectable()
export class DeleteUserUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
  ) {}

  async execute(id: string, currentUserId: string) {
    const user = await this.userRepo.findOne(id);
    if (!user) throw new NotFoundException('Id não existente');

    if (user.role === 'admin') {
      const adminCount = await this.userRepo.countByRole('admin');
      if (adminCount <= 1)
        throw new BadRequestException('Muss mindestens einen Superuser enthalten');
    }

    if (id === currentUserId)
      throw new BadRequestException('Sie können Ihr eigenes Konto nicht löschen');

    await this.userRepo.delete(id);
    return { message: 'Erfolgreich gelöscht!' };
  }
}
