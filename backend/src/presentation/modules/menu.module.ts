import { Module } from '@nestjs/common';
import { PrismaMenuRepository } from '../../infrastructure/prisma/repositories/prisma-menu.repository';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { CreateMenuUseCase } from '../../application/use-cases/menu/create-menu.use-case';
import { FindAllMenuUseCase } from '../../application/use-cases/menu/find-all-menu.use-case';
import { FindOneMenuUseCase } from '../../application/use-cases/menu/find-one-menu.use-case';
import { UpdateMenuUseCase } from '../../application/use-cases/menu/update-menu.use-case';
import { DeleteMenuUseCase } from '../../application/use-cases/menu/delete-menu.use-case';
import { SwitchMenuStatusUseCase } from '../../application/use-cases/menu/switch-menu-status.use-case';
import { MenuController } from '../controllers/menu/menu.controller';

@Module({
  providers: [
    { provide: INJECTION_TOKENS.MENU_REPOSITORY, useClass: PrismaMenuRepository },
    CreateMenuUseCase,
    FindAllMenuUseCase,
    FindOneMenuUseCase,
    UpdateMenuUseCase,
    DeleteMenuUseCase,
    SwitchMenuStatusUseCase,
  ],
  controllers: [MenuController],
})
export class MenuModule {}
