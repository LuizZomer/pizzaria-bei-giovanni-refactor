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
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/enums/role.enum';
import { AuthGuard } from 'src/guards/authUser.guard';
import { RoleGuard } from 'src/guards/role.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserUseCase } from 'src/application/use-cases/user/create-user.use-case';
import { FindAllUsersUseCase } from 'src/application/use-cases/user/find-all-users.use-case';
import { FindOneUserUseCase } from 'src/application/use-cases/user/find-one-user.use-case';
import { UpdateUserUseCase } from 'src/application/use-cases/user/update-user.use-case';
import { DeleteUserUseCase } from 'src/application/use-cases/user/delete-user.use-case';
import { User } from 'src/domain/entities/user.entity';

interface IReq {
  user: User;
}

@Roles(Role.ADMIN)
@UseGuards(AuthGuard, RoleGuard)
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
    const user = req.user;

    return this.deleteUserUseCase.execute(id, user.id);
  }
}
