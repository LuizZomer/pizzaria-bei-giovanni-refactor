import { Module } from '@nestjs/common';
import { MenuService } from './menu.service';
import { MenuController } from './menu.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthModule } from 'src/auth/auth.module';
import { UserModule } from 'src/user/user.module';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { PrismaMenuRepository } from 'src/infrastructure/prisma/repositories/prisma-menu.repository';
import { CreateMenuUseCase } from 'src/application/use-cases/menu/create-menu.use-case';
import { FindAllMenuUseCase } from 'src/application/use-cases/menu/find-all-menu.use-case';
import { FindOneMenuUseCase } from 'src/application/use-cases/menu/find-one-menu.use-case';
import { UpdateMenuUseCase } from 'src/application/use-cases/menu/update-menu.use-case';
import { DeleteMenuUseCase } from 'src/application/use-cases/menu/delete-menu.use-case';

@Module({
  imports: [UserModule, AuthModule],
  controllers: [MenuController],
  providers: [
    MenuService,
    PrismaService,
    { provide: INJECTION_TOKENS.MENU_REPOSITORY, useClass: PrismaMenuRepository },
    CreateMenuUseCase,
    FindAllMenuUseCase,
    FindOneMenuUseCase,
    UpdateMenuUseCase,
    DeleteMenuUseCase,
  ],
})
export class MenuModule {}
