import { Order } from '../entities/order.entity';

export interface CreateOrderItemData {
  menuId: string;
  quantity: number;
}

export interface CreateOrderData {
  customerName?: string;
  customerId?: string;
  items: CreateOrderItemData[];
}

export interface FindAllOrdersParams {
  revenue?: string;
  sequence?: 'asc' | 'desc';
}

export interface IOrderRepository {
  create(data: CreateOrderData): Promise<Order>;
  findAll(params: FindAllOrdersParams): Promise<Order[]>;
}
