import { Finance } from '../entities/finance.entity';

export interface CreateFinanceData {
  description: string;
  dueDate: Date | string;
  status: boolean;
  value: number;
  type: string;
  revenueId?: string;
  userId?: string;
}

export interface FindAllFinanceParams {
  page: number;
  take: number;
  status?: string;
  type?: string;
  initialDate?: string;
  finalDate?: string;
}

export interface UpdateFinanceData {
  description?: string;
  dueDate?: Date | string;
  status?: boolean;
  value?: number;
  type?: string;
}

export interface IFinanceRepository {
  create(data: CreateFinanceData, userId?: string): Promise<void>;
  findAll(params: FindAllFinanceParams): Promise<{ finances: Finance[]; financesCount: number }>;
  count(id: string): Promise<number>;
  update(id: string, data: UpdateFinanceData, userId?: string): Promise<void>;
  delete(id: string): Promise<void>;
  findByRevenueId(revenueId: string): Promise<Finance | null>;
  updateStatusByRevenueId(revenueId: string, status: boolean): Promise<void>;
  findAllForCalc(params: { initialDate?: string; finalDate?: string }): Promise<Finance[]>;
}
