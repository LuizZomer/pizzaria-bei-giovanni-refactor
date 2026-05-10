import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  IMenuRepository,
  FindAllMenuParams,
} from '../../../domain/repositories/menu.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';

@Injectable()
export class FindAllMenuUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.MENU_REPOSITORY)
    private readonly menuRepo: IMenuRepository,
  ) {}

  async execute(params: FindAllMenuParams) {
    if (params.page < 1)
      throw new BadRequestException('Seite muss größer als Null sein');
    return this.menuRepo.findAll(params);
  }
}
