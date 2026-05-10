import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  IOrderRepository,
  CreateOrderData,
  FindAllOrdersParams,
  CreateOrderLogData,
} from '../../domain/repositories/order.repository.interface';
import { Order } from '../../domain/entities/order.entity';
import { OrderItem } from '../../domain/entities/order-item.entity';

@Injectable()
export class PrismaOrderRepository implements IOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateOrderData): Promise<Order> {
    const prismaOrder = await this.prisma.order.create({
      data: {
        OrderItems: { create: data.items },
        customerName: data.customerName,
        customerId: data.customerId || undefined,
      },
      include: {
        OrderItems: {
          include: { Menu: true },
        },
      },
    });

    const order = new Order();
    order.id = prismaOrder.id;
    order.customerId = prismaOrder.customerId ?? undefined;
    order.customerName = prismaOrder.customerName ?? undefined;
    order.createdAt = prismaOrder.createdAt;
    order.items = prismaOrder.OrderItems.map((item) => {
      const oi = new OrderItem();
      oi.id = item.id;
      oi.orderId = item.orderId;
      oi.menuId = item.menuId;
      oi.quantity = item.quantity;
      oi.type = item.Menu.type;
      oi.menuValue = item.Menu.value;
      return oi;
    });

    return order;
  }

  async findAll(params: FindAllOrdersParams): Promise<Order[]> {
    return this.prisma.order.findMany({
      select: {
        Revenue: { select: { id: true, status: true, value: true } },
        OrderItems: { include: { Menu: true } },
        customerId: true,
        id: true,
        createdAt: true,
        customerName: true,
      },
      orderBy: { createdAt: params.sequence || undefined },
      where: {
        Revenue: {
          status: params.revenue ? params.revenue === 'true' : undefined,
        },
      },
    }) as unknown as Order[];
  }

  async createLog(data: CreateOrderLogData): Promise<void> {
    await this.prisma.orderLog.create({ data });
  }
}
