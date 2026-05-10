import { Customer } from '../entities/customer.entity';

export interface CreateCustomerData {
  fullName: string;
  email: string;
  password: string;
  idnr: string;
  loyalty_points?: number;
  status: boolean;
}

export interface FindAllCustomersParams {
  page: number;
  take: number;
  search?: string;
  status?: string;
}

export interface UpdateCustomerData {
  fullName?: string;
  email?: string;
  password?: string;
  idnr?: string;
  loyalty_points?: number;
  status?: boolean;
}

export interface ICustomerRepository {
  create(data: CreateCustomerData): Promise<void>;
  findAll(
    params: FindAllCustomersParams,
  ): Promise<{ customers: Customer[]; customersCount: number }>;
  findOne(id: string): Promise<Customer | null>;
  findByEmail(email: string): Promise<Customer | null>;
  update(id: string, data: UpdateCustomerData): Promise<void>;
  delete(id: string): Promise<void>;
  incrementLoyaltyPoints(id: string, points: number): Promise<void>;
}
