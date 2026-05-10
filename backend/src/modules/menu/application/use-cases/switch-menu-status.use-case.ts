import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IMenuRepository } from '../../domain/repositories/menu.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class SwitchMenuStatusUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.MENU_REPOSITORY)
    private readonly menuRepo: IMenuRepository,
  ) {}

  async execute(id: string) {
    const menu = await this.menuRepo.findOne(id);
    if (!menu) throw new NotFoundException('Id não existente');

    await this.menuRepo.update(id, { status: !menu.status });
    return { message: 'Erfolgreich aktualisiert!' };
  }
}
