import { Module } from '@nestjs/common';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { PrismaMenuRepository } from './infrastructure/repositories/prisma-menu.repository';
import { CreateMenuUseCase } from './application/use-cases/create-menu.use-case';
import { FindAllMenuUseCase } from './application/use-cases/find-all-menu.use-case';
import { FindOneMenuUseCase } from './application/use-cases/find-one-menu.use-case';
import { UpdateMenuUseCase } from './application/use-cases/update-menu.use-case';
import { DeleteMenuUseCase } from './application/use-cases/delete-menu.use-case';
import { SwitchMenuStatusUseCase } from './application/use-cases/switch-menu-status.use-case';
import { MenuController } from './presentation/controllers/menu.controller';
import { UserModule } from '../user/user.module';

@Module({
  imports: [UserModule],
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
