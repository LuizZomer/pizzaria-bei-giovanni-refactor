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
import { AuthCustomerGuard } from 'src/guards/authCustomer.guard';
import { AuthGuard } from 'src/guards/authUser.guard';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { UpdateCustomerInfoDTO } from './dto/update-customer-info.dto';
import { Customer } from '@prisma/client';
import { FindAllCustomersUseCase } from 'src/application/use-cases/customer/find-all-customers.use-case';
import { FindOneCustomerUseCase } from 'src/application/use-cases/customer/find-one-customer.use-case';
import { UpdateCustomerUseCase } from 'src/application/use-cases/customer/update-customer.use-case';
import { DeleteCustomerUseCase } from 'src/application/use-cases/customer/delete-customer.use-case';

interface IReq {
  customer: Customer;
}

@Controller('customer')
export class CustomerController {
  constructor(
    private readonly customerService: CustomerService,
    private readonly findAllCustomersUseCase: FindAllCustomersUseCase,
    private readonly findOneCustomerUseCase: FindOneCustomerUseCase,
    private readonly updateCustomerUseCase: UpdateCustomerUseCase,
    private readonly deleteCustomerUseCase: DeleteCustomerUseCase,
  ) {}

  @UseGuards(AuthGuard)
  @Post()
  create(@Body() customer: CreateCustomerDto) {
    return this.customerService.create(customer);
  }

  @UseGuards(AuthGuard)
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
    const customerId = req.customer.id;
    return this.findOneCustomerUseCase.execute(customerId);
  }

  @UseGuards(AuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() customer: UpdateCustomerDto) {
    return this.updateCustomerUseCase.execute(id, customer);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deleteCustomerUseCase.execute(id);
  }

  @UseGuards(AuthCustomerGuard)
  @Patch('info')
  emailAndPassword(@Req() req: IReq, @Body() payload: UpdateCustomerInfoDTO) {
    const customerId = req.customer.id;
    return this.customerService.updateCustomerInfo(customerId, payload);
  }

  @UseGuards(AuthGuard)
  @Patch('status/:id')
  switchStatus(@Param('id') id: string) {
    return this.customerService.switchStatus(id);
  }
}
