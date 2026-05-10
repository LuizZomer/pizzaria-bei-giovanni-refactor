import { Module } from '@nestjs/common';
import { SharedModule } from './shared/infrastructure/shared.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { CustomerModule } from './modules/customer/customer.module';
import { OrderModule } from './modules/order/order.module';
import { MenuModule } from './modules/menu/menu.module';
import { RevenueModule } from './modules/revenue/revenue.module';
import { FinanceModule } from './modules/finance/finance.module';
import { ContactModule } from './modules/contact/contact.module';

@Module({
  imports: [
    SharedModule,
    UserModule,
    CustomerModule,
    AuthModule,
    MenuModule,
    ContactModule,
    FinanceModule,
    RevenueModule,
    OrderModule,
  ],
})
export class AppModule {}
