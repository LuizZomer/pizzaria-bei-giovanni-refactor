import { Module } from '@nestjs/common';
import { PrismaCustomerRepository } from '../../infrastructure/prisma/repositories/prisma-customer.repository';
import { BcryptPasswordHasher } from '../../infrastructure/services/bcrypt-password-hasher';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { CreateCustomerUseCase } from '../../application/use-cases/customer/create-customer.use-case';
import { FindAllCustomersUseCase } from '../../application/use-cases/customer/find-all-customers.use-case';
import { FindOneCustomerUseCase } from '../../application/use-cases/customer/find-one-customer.use-case';
import { UpdateCustomerUseCase } from '../../application/use-cases/customer/update-customer.use-case';
import { DeleteCustomerUseCase } from '../../application/use-cases/customer/delete-customer.use-case';
import { UpdateCustomerInfoUseCase } from '../../application/use-cases/customer/update-customer-info.use-case';
import { SwitchCustomerStatusUseCase } from '../../application/use-cases/customer/switch-customer-status.use-case';
import { IncrementLoyaltyPointsUseCase } from '../../application/use-cases/customer/increment-loyalty-points.use-case';
import { CustomerController } from '../controllers/customer/customer.controller';

@Module({
  providers: [
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    { provide: INJECTION_TOKENS.PASSWORD_HASHER, useClass: BcryptPasswordHasher },
    CreateCustomerUseCase,
    FindAllCustomersUseCase,
    FindOneCustomerUseCase,
    UpdateCustomerUseCase,
    DeleteCustomerUseCase,
    UpdateCustomerInfoUseCase,
    SwitchCustomerStatusUseCase,
    IncrementLoyaltyPointsUseCase,
  ],
  controllers: [CustomerController],
})
export class CustomerModule {}
