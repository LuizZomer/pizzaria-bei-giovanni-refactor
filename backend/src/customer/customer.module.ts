import { forwardRef, Module } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CustomerController } from './customer.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthModule } from 'src/auth/auth.module';
import { UserModule } from 'src/user/user.module';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { PrismaCustomerRepository } from 'src/infrastructure/prisma/repositories/prisma-customer.repository';
import { FindAllCustomersUseCase } from 'src/application/use-cases/customer/find-all-customers.use-case';
import { FindOneCustomerUseCase } from 'src/application/use-cases/customer/find-one-customer.use-case';
import { UpdateCustomerUseCase } from 'src/application/use-cases/customer/update-customer.use-case';
import { DeleteCustomerUseCase } from 'src/application/use-cases/customer/delete-customer.use-case';
import { IncrementLoyaltyPointsUseCase } from 'src/application/use-cases/customer/increment-loyalty-points.use-case';

@Module({
  imports: [forwardRef(() => AuthModule), forwardRef(() => UserModule)],
  controllers: [CustomerController],
  providers: [
    CustomerService,
    PrismaService,
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    FindAllCustomersUseCase,
    FindOneCustomerUseCase,
    UpdateCustomerUseCase,
    DeleteCustomerUseCase,
    IncrementLoyaltyPointsUseCase,
  ],
  exports: [CustomerService],
})
export class CustomerModule {}
