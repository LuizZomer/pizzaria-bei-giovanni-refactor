import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from 'src/guards/authUser.guard';
import { RoleGuard } from 'src/guards/role.guard';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/enums/role.enum';
import { CreateFinanceDTO } from './dto/create-payable-account.dto copy';
import { UpdateFinanceDTO } from './dto/update-payable-account.dto copy 2';
import { FindAllFinanceUseCase } from 'src/application/use-cases/finance/find-all-finance.use-case';
import { CreateFinanceUseCase } from 'src/application/use-cases/finance/create-finance.use-case';
import { UpdateFinanceUseCase } from 'src/application/use-cases/finance/update-finance.use-case';
import { DeleteFinanceUseCase } from 'src/application/use-cases/finance/delete-finance.use-case';
import { GeneralIncomeCalcUseCase } from 'src/application/use-cases/finance/general-income-calc.use-case';

@Roles(Role.ADMIN, Role.FINANCIAL)
@UseGuards(AuthGuard, RoleGuard)
@Controller('finance')
export class FinanceController {
  constructor(
    private readonly findAllFinanceUseCase: FindAllFinanceUseCase,
    private readonly createFinanceUseCase: CreateFinanceUseCase,
    private readonly updateFinanceUseCase: UpdateFinanceUseCase,
    private readonly deleteFinanceUseCase: DeleteFinanceUseCase,
    private readonly generalIncomeCalcUseCase: GeneralIncomeCalcUseCase,
  ) {}

  @Get()
  async findAll(
    @Query('page', ParseIntPipe) page: number,
    @Query('take', ParseIntPipe) take: number,
    @Query('status') status: string,
    @Query('type') type: string,
    @Query('finalDate') finalDate: string,
    @Query('initialDate') initialDate: string,
  ) {
    return this.findAllFinanceUseCase.execute({
      page,
      take,
      status,
      type,
      finalDate,
      initialDate,
    });
  }

  @Get('income')
  async FinanceData(
    @Query('finalDate') finalDate: string,
    @Query('initialDate') initialDate: string,
  ) {
    return this.generalIncomeCalcUseCase.execute({ finalDate, initialDate });
  }

  @Post()
  async create(@Req() req: any, @Body() finance: CreateFinanceDTO) {
    const userId = req.user.id;
    return this.createFinanceUseCase.execute(finance, userId);
  }

  @Patch(':financeId')
  async update(
    @Param('financeId') financeId: string,
    @Req() req: any,
    @Body() finance: UpdateFinanceDTO,
  ) {
    const userId = req.user.id;
    return this.updateFinanceUseCase.execute(financeId, finance, userId);
  }

  @Delete(':financeId')
  async delete(@Param('financeId') id: string) {
    return this.deleteFinanceUseCase.execute(id);
  }
}
