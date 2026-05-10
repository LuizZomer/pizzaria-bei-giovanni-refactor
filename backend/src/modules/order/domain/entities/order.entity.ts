import { OrderItem } from './order-item.entity';

export class Order {
  id: string;
  customerName?: string;
  customerId?: string;
  createdAt: Date;
  items: OrderItem[];

  calculateLoyaltyPoints(): number {
    const points = this.items.map((item) => {
      switch (item.type) {
        case 'drink':
          return 10 * item.quantity;
        case 'noodle':
          return 45 * item.quantity;
        case 'pizza':
          return 50 * item.quantity;
        case 'salad':
          return 40 * item.quantity;
        default:
          return 0;
      }
    });

    return points.reduce((total, actual) => total + actual, 0);
  }
}
