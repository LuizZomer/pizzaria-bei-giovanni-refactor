import { Revenue } from '../entities/revenue.entity';

export interface CreateRevenueData {
  date: Date;
  value: number;
  orderId?: string;
  customerId?: string;
  customerName?: string;
}

export interface IRevenueRepository {
  create(data: CreateRevenueData): Promise<Revenue>;
  findAll(): Promise<Revenue[]>;
  findOne(id: string): Promise<Revenue | null>;
  update(id: string, data: Partial<Revenue>): Promise<void>;
  delete(id: string): Promise<void>;
  count(id: string): Promise<number>;
}
