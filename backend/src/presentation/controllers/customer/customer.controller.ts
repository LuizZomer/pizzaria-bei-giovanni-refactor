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
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthUserGuard } from '../../guards/auth-user.guard';
import { AuthCustomerGuard } from '../../guards/auth-customer.guard';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { UpdateCustomerInfoDTO } from './dto/update-customer-info.dto';
import { CreateCustomerUseCase } from '../../../application/use-cases/customer/create-customer.use-case';
import { FindAllCustomersUseCase } from '../../../application/use-cases/customer/find-all-customers.use-case';
import { FindOneCustomerUseCase } from '../../../application/use-cases/customer/find-one-customer.use-case';
import { UpdateCustomerUseCase } from '../../../application/use-cases/customer/update-customer.use-case';
import { DeleteCustomerUseCase } from '../../../application/use-cases/customer/delete-customer.use-case';
import { UpdateCustomerInfoUseCase } from '../../../application/use-cases/customer/update-customer-info.use-case';
import { SwitchCustomerStatusUseCase } from '../../../application/use-cases/customer/switch-customer-status.use-case';

interface IReq {
  customer: { id: string };
}

@Controller('customer')
export class CustomerController {
  constructor(
    private readonly createCustomerUseCase: CreateCustomerUseCase,
    private readonly findAllCustomersUseCase: FindAllCustomersUseCase,
    private readonly findOneCustomerUseCase: FindOneCustomerUseCase,
    private readonly updateCustomerUseCase: UpdateCustomerUseCase,
    private readonly deleteCustomerUseCase: DeleteCustomerUseCase,
    private readonly updateCustomerInfoUseCase: UpdateCustomerInfoUseCase,
    private readonly switchCustomerStatusUseCase: SwitchCustomerStatusUseCase,
  ) {}

  @UseGuards(AuthUserGuard)
  @Post()
  create(@Body() customer: CreateCustomerDto) {
    return this.createCustomerUseCase.execute(customer);
  }

  @UseGuards(AuthUserGuard)
  @Get()
  findAll(
    @Query('take', ParseIntPipe) take: number,
    @Query('page', ParseIntPipe) page: number,
    @Query('search') search: string,
    @Query('status') status: string,
  ) {
    return this.findAllCustomersUseCase.execute({ page, take, search, status });
  }

  @UseGuards(AuthCustomerGuard)
  @Get('info')
  findOne(@Req() req: IReq) {
    return this.findOneCustomerUseCase.execute(req.customer.id);
  }

  @UseGuards(AuthUserGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() customer: UpdateCustomerDto) {
    return this.updateCustomerUseCase.execute(id, customer);
  }

  @UseGuards(AuthUserGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deleteCustomerUseCase.execute(id);
  }

  @UseGuards(AuthCustomerGuard)
  @Patch('info')
  emailAndPassword(@Req() req: IReq, @Body() payload: UpdateCustomerInfoDTO) {
    return this.updateCustomerInfoUseCase.execute(req.customer.id, payload);
  }

  @UseGuards(AuthUserGuard)
  @Patch('status/:id')
  switchStatus(@Param('id') id: string) {
    return this.switchCustomerStatusUseCase.execute(id);
  }
}
