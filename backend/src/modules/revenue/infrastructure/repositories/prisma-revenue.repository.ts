import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  IRevenueRepository,
  CreateRevenueData,
} from '../../domain/repositories/revenue.repository.interface';
import { Revenue } from '../../domain/entities/revenue.entity';

@Injectable()
export class PrismaRevenueRepository implements IRevenueRepository {
  constructor(private readonly prisma: PrismaService) {}

  private mapToEntity(raw: {
    id: string;
    status: boolean;
    value: number;
    date: Date;
    orderId?: string | null;
    customerId?: string | null;
    customerName?: string | null;
  }): Revenue {
    const entity = new Revenue();
    entity.id = raw.id;
    entity.status = raw.status;
    entity.value = raw.value;
    entity.date = raw.date;
    entity.orderId = raw.orderId ?? undefined;
    entity.customerId = raw.customerId ?? undefined;
    entity.customerName = raw.customerName ?? undefined;
    return entity;
  }

  async create(data: CreateRevenueData): Promise<Revenue> {
    const revenue = await this.prisma.revenue.create({
      data: {
        date: data.date,
        status: false,
        orderId: data.orderId,
        customerId: data.customerId,
        customerName: data.customerName,
        value: data.value,
      },
    });
    return this.mapToEntity(revenue);
  }

  async findAll(): Promise<Revenue[]> {
    return this.prisma.revenue.findMany() as unknown as Revenue[];
  }

  async findOne(id: string): Promise<Revenue | null> {
    const revenue = await this.prisma.revenue.findUnique({ where: { id } });
    if (!revenue) return null;
    return this.mapToEntity(revenue);
  }

  async update(id: string, data: Partial<Revenue>): Promise<void> {
    await this.prisma.revenue.update({ data, where: { id } });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.revenue.delete({ where: { id } });
  }

  async count(id: string): Promise<number> {
    return this.prisma.revenue.count({ where: { id } });
  }
}
