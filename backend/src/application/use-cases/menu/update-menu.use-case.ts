import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  IMenuRepository,
  UpdateMenuData,
} from '../../../domain/repositories/menu.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';

@Injectable()
export class UpdateMenuUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.MENU_REPOSITORY)
    private readonly menuRepo: IMenuRepository,
  ) {}

  async execute(id: string, data: UpdateMenuData) {
    const exists = await this.menuRepo.count(id);
    if (!exists) throw new NotFoundException('Id não existente');
    await this.menuRepo.update(id, data);
    return { message: 'Erfolgreich aktualisiert!' };
  }
}
