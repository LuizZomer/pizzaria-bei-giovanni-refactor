import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  IFinanceRepository,
  CreateFinanceData,
  FindAllFinanceParams,
  UpdateFinanceData,
} from '../../domain/repositories/finance.repository.interface';
import { Finance } from '../../domain/entities/finance.entity';

@Injectable()
export class PrismaFinanceRepository implements IFinanceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateFinanceData, userId?: string): Promise<void> {
    await this.prisma.finance.create({
      data: {
        description: data.description,
        dueDate: new Date(data.dueDate),
        status: data.status,
        value: data.value,
        userId,
        type: data.type,
        revenueId: data.revenueId,
      },
    });
  }

  private parseDateRange(initialDate?: string, finalDate?: string) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const lte = finalDate ? new Date(finalDate) : todayEnd;
    if (finalDate) lte.setDate(lte.getDate() + 1);

    return {
      gte: initialDate ? new Date(initialDate) : todayStart,
      lte,
    };
  }

  private parseStatus(status?: string): boolean | undefined {
    if (status === 'true') return true;
    if (status === 'false') return false;
    return undefined;
  }

  async findAll(
    params: FindAllFinanceParams,
  ): Promise<{ finances: Finance[]; financesCount: number }> {
    const { page, take, status, type, finalDate, initialDate } = params;

    const where = {
      status: this.parseStatus(status),
      type: type || undefined,
      createdAt: this.parseDateRange(initialDate, finalDate),
    };

    const financeTableCount = await this.prisma.finance.count({ where });
    const count = Math.ceil(financeTableCount / take);

    const finances = await this.prisma.finance.findMany({
      select: {
        createdAt: true,
        description: true,
        dueDate: true,
        id: true,
        Revenue: false,
        revenueId: false,
        status: true,
        type: true,
        value: true,
        userId: false,
        User: { select: { fullName: true } },
      },
      take,
      skip: (page - 1) * take,
      where,
    }) as unknown as Finance[];

    await Promise.all(
      finances.map(async (finance) => {
        const entity = Object.assign(new Finance(), finance);
        if (entity.isOverdue()) {
          await this.prisma.finance.update({
            data: { status: true },
            where: { id: finance.id },
          });
        }
      }),
    );

    return { finances, financesCount: count };
  }

  async count(id: string): Promise<number> {
    return this.prisma.finance.count({ where: { id } });
  }

  async update(
    id: string,
    data: UpdateFinanceData,
    userId?: string,
  ): Promise<void> {
    await this.prisma.finance.update({
      data: { ...data, userId },
      where: { id },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.finance.delete({ where: { id } });
  }

  async findByRevenueId(revenueId: string): Promise<Finance | null> {
    return this.prisma.finance.findFirst({
      where: { revenueId },
    }) as unknown as Finance | null;
  }

  async updateStatusByRevenueId(
    revenueId: string,
    status: boolean,
  ): Promise<void> {
    await this.prisma.finance.update({
      data: { status },
      where: { revenueId },
    });
  }

  async findAllForCalc(params: {
    initialDate?: string;
    finalDate?: string;
  }): Promise<Finance[]> {
    return this.prisma.finance.findMany({
      where: {
        createdAt: this.parseDateRange(params.initialDate, params.finalDate),
      },
    }) as unknown as Finance[];
  }
}
