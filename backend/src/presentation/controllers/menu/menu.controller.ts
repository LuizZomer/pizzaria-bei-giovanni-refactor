import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { AuthUserGuard } from '../../guards/auth-user.guard';
import { CreateMenuUseCase } from '../../../application/use-cases/menu/create-menu.use-case';
import { FindAllMenuUseCase } from '../../../application/use-cases/menu/find-all-menu.use-case';
import { FindOneMenuUseCase } from '../../../application/use-cases/menu/find-one-menu.use-case';
import { UpdateMenuUseCase } from '../../../application/use-cases/menu/update-menu.use-case';
import { DeleteMenuUseCase } from '../../../application/use-cases/menu/delete-menu.use-case';
import { SwitchMenuStatusUseCase } from '../../../application/use-cases/menu/switch-menu-status.use-case';

@Controller('menu')
export class MenuController {
  constructor(
    private readonly createMenuUseCase: CreateMenuUseCase,
    private readonly findAllMenuUseCase: FindAllMenuUseCase,
    private readonly findOneMenuUseCase: FindOneMenuUseCase,
    private readonly updateMenuUseCase: UpdateMenuUseCase,
    private readonly deleteMenuUseCase: DeleteMenuUseCase,
    private readonly switchMenuStatusUseCase: SwitchMenuStatusUseCase,
  ) {}

  @UseGuards(AuthUserGuard)
  @Post()
  create(@Body() item: CreateMenuDto) {
    return this.createMenuUseCase.execute(item);
  }

  @Get()
  findAll(
    @Query('take', ParseIntPipe) take: number,
    @Query('page', ParseIntPipe) page: number,
    @Query('search') search: string,
    @Query('type') type: string,
    @Query('size') size: string,
    @Query('status') status: string,
  ) {
    return this.findAllMenuUseCase.execute({ take, page, search, size, type, status });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.findOneMenuUseCase.execute(id);
  }

  @UseGuards(AuthUserGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() item: UpdateMenuDto) {
    return this.updateMenuUseCase.execute(id, item);
  }

  @UseGuards(AuthUserGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deleteMenuUseCase.execute(id);
  }

  @UseGuards(AuthUserGuard)
  @Patch('status/:id')
  switchStatus(@Param('id') id: string) {
    return this.switchMenuStatusUseCase.execute(id);
  }
}
