import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IRevenueRepository } from '../../domain/repositories/revenue.repository.interface';
import { IFinanceRepository } from '../../../finance/domain/repositories/finance.repository.interface';
import { ICustomerRepository } from '../../../customer/domain/repositories/customer.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';
import { Order } from '../../../order/domain/entities/order.entity';
import { OrderItem } from '../../../order/domain/entities/order-item.entity';

export interface PayRevenueInput {
  revenueId: string;
  orderInfo: {
    customerId: string | null;
    orderInfo: { type: string; quantity: number }[];
  };
}

@Injectable()
export class PayRevenueUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.REVENUE_REPOSITORY)
    private readonly revenueRepo: IRevenueRepository,
    @Inject(INJECTION_TOKENS.FINANCE_REPOSITORY)
    private readonly financeRepo: IFinanceRepository,
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
  ) {}

  async execute({ revenueId, orderInfo }: PayRevenueInput) {
    const revenue = await this.revenueRepo.findOne(revenueId);
    if (!revenue) throw new NotFoundException('Id de pagamento não encontrado!');

    const newStatus = !revenue.status;

    await this.revenueRepo.update(revenueId, { status: newStatus });
    await this.financeRepo.updateStatusByRevenueId(revenueId, newStatus);

    if (orderInfo.customerId) {
      const customer = await this.customerRepo.findOne(orderInfo.customerId);
      if (customer && customer.status) {
        const order = new Order();
        order.items = orderInfo.orderInfo.map((item) => {
          const oi = new OrderItem();
          oi.type = item.type;
          oi.quantity = item.quantity;
          return oi;
        });
        const points = order.calculateLoyaltyPoints();
        await this.customerRepo.incrementLoyaltyPoints(
          orderInfo.customerId,
          points,
        );
      }
    }

    return { message: 'Erfolgreich aktualisiert!' };
  }
}
