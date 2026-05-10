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
import { MenuService } from './menu.service';
import { AuthGuard } from 'src/guards/authUser.guard';
import { CreateMenuUseCase } from 'src/application/use-cases/menu/create-menu.use-case';
import { FindAllMenuUseCase } from 'src/application/use-cases/menu/find-all-menu.use-case';
import { FindOneMenuUseCase } from 'src/application/use-cases/menu/find-one-menu.use-case';
import { UpdateMenuUseCase } from 'src/application/use-cases/menu/update-menu.use-case';
import { DeleteMenuUseCase } from 'src/application/use-cases/menu/delete-menu.use-case';

@Controller('menu')
export class MenuController {
  constructor(
    private readonly menuService: MenuService,
    private readonly createMenuUseCase: CreateMenuUseCase,
    private readonly findAllMenuUseCase: FindAllMenuUseCase,
    private readonly findOneMenuUseCase: FindOneMenuUseCase,
    private readonly updateMenuUseCase: UpdateMenuUseCase,
    private readonly deleteMenuUseCase: DeleteMenuUseCase,
  ) {}

  @UseGuards(AuthGuard)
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

  @UseGuards(AuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() item: UpdateMenuDto) {
    return this.updateMenuUseCase.execute(id, item);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deleteMenuUseCase.execute(id);
  }

  @UseGuards(AuthGuard)
  @Patch('status/:id')
  switchStatus(@Param('id') id: string) {
    return this.menuService.switchStatus(id);
  }
}
