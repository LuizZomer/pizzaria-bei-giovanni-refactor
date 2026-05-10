import { Inject, Injectable } from '@nestjs/common';
import {
  IMenuRepository,
  CreateMenuData,
} from '../../../domain/repositories/menu.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';

@Injectable()
export class CreateMenuUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.MENU_REPOSITORY)
    private readonly menuRepo: IMenuRepository,
  ) {}

  async execute(data: CreateMenuData) {
    await this.menuRepo.create(data);
    return { message: 'Erfolgreich erstellt!' };
  }
}
