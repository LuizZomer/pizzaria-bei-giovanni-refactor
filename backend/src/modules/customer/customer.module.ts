import { Module } from '@nestjs/common';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { PrismaCustomerRepository } from './infrastructure/repositories/prisma-customer.repository';
import { CreateCustomerUseCase } from './application/use-cases/create-customer.use-case';
import { FindAllCustomersUseCase } from './application/use-cases/find-all-customers.use-case';
import { FindOneCustomerUseCase } from './application/use-cases/find-one-customer.use-case';
import { UpdateCustomerUseCase } from './application/use-cases/update-customer.use-case';
import { DeleteCustomerUseCase } from './application/use-cases/delete-customer.use-case';
import { UpdateCustomerInfoUseCase } from './application/use-cases/update-customer-info.use-case';
import { SwitchCustomerStatusUseCase } from './application/use-cases/switch-customer-status.use-case';
import { IncrementLoyaltyPointsUseCase } from './application/use-cases/increment-loyalty-points.use-case';
import { CustomerController } from './presentation/controllers/customer.controller';
import { AuthCustomerGuard } from './presentation/guards/auth-customer.guard';
import { UserModule } from '../user/user.module';

@Module({
  imports: [UserModule],
  providers: [
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    CreateCustomerUseCase,
    FindAllCustomersUseCase,
    FindOneCustomerUseCase,
    UpdateCustomerUseCase,
    DeleteCustomerUseCase,
    UpdateCustomerInfoUseCase,
    SwitchCustomerStatusUseCase,
    IncrementLoyaltyPointsUseCase,
    AuthCustomerGuard,
  ],
  controllers: [CustomerController],
  exports: [
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    AuthCustomerGuard,
  ],
})
export class CustomerModule {}
