import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateCustomerData,
  FindAllCustomersParams,
  ICustomerRepository,
  UpdateCustomerData,
} from 'src/domain/repositories/customer.repository.interface';
import { Customer } from 'src/domain/entities/customer.entity';

@Injectable()
export class PrismaCustomerRepository implements ICustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCustomerData): Promise<void> {
    await this.prisma.customer.create({ data });
  }

  async findAll(
    params: FindAllCustomersParams,
  ): Promise<{ customers: Customer[]; customersCount: number }> {
    const where = {
      fullName: { contains: params.search || undefined },
      status:
        params.status !== undefined
          ? { equals: params.status === 'true' }
          : undefined,
    };

    const [total, customers] = await Promise.all([
      this.prisma.customer.count({ where }),
      this.prisma.customer.findMany({
        take: params.take,
        skip: (params.page - 1) * params.take,
        where,
      }),
    ]);

    const customersCount = Math.ceil(total / params.take);
    return { customers: customers as unknown as Customer[], customersCount };
  }

  async findOne(id: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findUnique({ where: { id } });
    return customer as unknown as Customer | null;
  }

  async findByEmail(email: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findFirst({
      where: { email },
    });
    return customer as unknown as Customer | null;
  }

  async update(id: string, data: UpdateCustomerData): Promise<void> {
    await this.prisma.customer.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.customer.delete({ where: { id } });
  }

  async incrementLoyaltyPoints(id: string, points: number): Promise<void> {
    await this.prisma.customer.update({
      where: { id },
      data: { loyalty_points: { increment: points } },
    });
  }
}
