import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  ICustomerRepository,
  CreateCustomerData,
  FindAllCustomersParams,
  UpdateCustomerData,
} from '../../domain/repositories/customer.repository.interface';
import { Customer } from '../../domain/entities/customer.entity';

@Injectable()
export class PrismaCustomerRepository implements ICustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCustomerData): Promise<void> {
    await this.prisma.customer.create({
      data: { ...data, loyalty_points: data.loyalty_points ?? 0 },
    });
  }

  async findAll(
    params: FindAllCustomersParams,
  ): Promise<{ customers: Customer[]; customersCount: number }> {
    const { page, take, search, status } = params;
    const where = {
      fullName: { contains: search || undefined },
      status: { equals: status ? status === 'true' : undefined },
    };

    const total = await this.prisma.customer.count({ where });
    const customersCount = Math.ceil(total / take);

    const customers = await this.prisma.customer.findMany({
      select: {
        Contact: false,
        createdAt: true,
        email: true,
        fullName: true,
        id: true,
        idnr: true,
        loyalty_points: true,
        Order: false,
        OrderLog: false,
        password: false,
        Revenue: false,
        status: true,
        updateAt: false,
      },
      take,
      skip: (page - 1) * take,
      where,
    }) as unknown as Customer[];

    return { customers, customersCount };
  }

  async findOne(id: string): Promise<Customer | null> {
    return this.prisma.customer.findUnique({
      select: {
        loyalty_points: true,
        idnr: true,
        fullName: true,
        email: true,
        id: true,
        status: true,
        createdAt: true,
        password: false,
        updateAt: false,
        OrderLog: {
          select: {
            Order: {
              select: {
                id: true,
                Revenue: {
                  select: {
                    date: true,
                    value: true,
                    status: true,
                  },
                },
                OrderItems: {
                  include: {
                    Menu: {
                      select: {
                        description: true,
                        id: true,
                        name: true,
                        value: true,
                        type: true,
                        size: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      where: { id },
    }) as unknown as Customer | null;
  }

  async findByEmail(email: string): Promise<Customer | null> {
    return this.prisma.customer.findFirst({
      where: { email },
    }) as unknown as Customer | null;
  }

  async update(id: string, data: UpdateCustomerData): Promise<void> {
    const updateData: Record<string, unknown> = { ...data };
    if (data.password) {
      updateData.password = await bcrypt.hash(
        data.password,
        await bcrypt.genSalt(),
      );
    }
    await this.prisma.customer.update({ data: updateData, where: { id } });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.customer.delete({ where: { id } });
  }

  async incrementLoyaltyPoints(id: string, points: number): Promise<void> {
    await this.prisma.customer.update({
      data: { loyalty_points: { increment: points } },
      where: { id },
    });
  }
}
