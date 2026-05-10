import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { IOrderRepository } from '../../domain/repositories/order.repository.interface';
import { IRevenueRepository } from '../../../revenue/domain/repositories/revenue.repository.interface';
import { IFinanceRepository } from '../../../finance/domain/repositories/finance.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';
import { FinanceType } from '../../../../shared/enums/financeTypes.enum';

export interface CreateOrderInput {
  OrderItems: { menuId: string; quantity: number }[];
  customerId?: string;
  customerName?: string;
}

@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.ORDER_REPOSITORY)
    private readonly orderRepo: IOrderRepository,
    @Inject(INJECTION_TOKENS.REVENUE_REPOSITORY)
    private readonly revenueRepo: IRevenueRepository,
    @Inject(INJECTION_TOKENS.FINANCE_REPOSITORY)
    private readonly financeRepo: IFinanceRepository,
  ) {}

  async execute(input: CreateOrderInput): Promise<void> {
    if (!input.OrderItems.length)
      throw new BadRequestException('Warenkorb ist leer!');

    const order = await this.orderRepo.create({
      customerName: input.customerName,
      customerId: input.customerId,
      items: input.OrderItems,
    });

    let value = 0;
    order.items.forEach((item) => {
      value += (item.menuValue ?? 0) * item.quantity;
    });

    const overDueDate = new Date();
    overDueDate.setDate(overDueDate.getDate() + 1);

    const revenue = await this.revenueRepo.create({
      date: new Date(),
      value,
      orderId: order.id,
      customerName: input.customerName,
      customerId: input.customerId,
    });

    await this.financeRepo.create({
      dueDate: overDueDate,
      status: false,
      type: FinanceType.RECEIVABLE,
      value,
      description: `Anfrage für ${input.customerName}`,
      revenueId: revenue.id,
    });

    if (input.customerId) {
      await this.orderRepo.createLog({
        customerId: input.customerId,
        orderId: order.id,
      });
    }
  }
}
