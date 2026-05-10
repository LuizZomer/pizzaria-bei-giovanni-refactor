import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../../../shared/decorators/role.decorator';
import { Role } from '../../../shared/enums/role.enum';
import { AuthUserGuard } from '../../guards/auth-user.guard';
import { RoleGuard } from '../../guards/role.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserUseCase } from '../../../application/use-cases/user/create-user.use-case';
import { FindAllUsersUseCase } from '../../../application/use-cases/user/find-all-users.use-case';
import { FindOneUserUseCase } from '../../../application/use-cases/user/find-one-user.use-case';
import { UpdateUserUseCase } from '../../../application/use-cases/user/update-user.use-case';
import { DeleteUserUseCase } from '../../../application/use-cases/user/delete-user.use-case';

interface IReq {
  user: { id: string };
}

@Roles(Role.ADMIN)
@UseGuards(AuthUserGuard, RoleGuard)
@Controller('user')
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findAllUsersUseCase: FindAllUsersUseCase,
    private readonly findOneUserUseCase: FindOneUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  @Post()
  create(@Body() user: CreateUserDto) {
    return this.createUserUseCase.execute(user);
  }

  @Get()
  findAll(
    @Query('take', ParseIntPipe) take: number,
    @Query('page', ParseIntPipe) page: number,
    @Query('search') search: string,
    @Query('role') role: string,
  ) {
    return this.findAllUsersUseCase.execute({ take, page, search, role });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.findOneUserUseCase.execute(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() user: UpdateUserDto) {
    return this.updateUserUseCase.execute(id, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: IReq) {
    return this.deleteUserUseCase.execute(id, req.user.id);
  }
}
