import { Module } from '@nestjs/common';
import { InfrastructureModule } from './presentation/modules/infrastructure.module';
import { AuthModule } from './presentation/modules/auth.module';
import { UserModule } from './presentation/modules/user.module';
import { CustomerModule } from './presentation/modules/customer.module';
import { OrderModule } from './presentation/modules/order.module';
import { MenuModule } from './presentation/modules/menu.module';
import { RevenueModule } from './presentation/modules/revenue.module';
import { FinanceModule } from './presentation/modules/finance.module';
import { ContactModule } from './presentation/modules/contact.module';

@Module({
  imports: [
    InfrastructureModule,
    AuthModule,
    UserModule,
    CustomerModule,
    OrderModule,
    MenuModule,
    RevenueModule,
    FinanceModule,
    ContactModule,
  ],
})
export class AppModule {}
