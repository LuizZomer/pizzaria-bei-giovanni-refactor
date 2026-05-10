import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IMenuRepository } from '../../domain/repositories/menu.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class DeleteMenuUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.MENU_REPOSITORY)
    private readonly menuRepo: IMenuRepository,
  ) {}

  async execute(id: string) {
    const exists = await this.menuRepo.count(id);
    if (!exists) throw new NotFoundException('Id não existente');
    await this.menuRepo.delete(id);
    return { message: 'Erfolgreich gelöscht!' };
  }
}
