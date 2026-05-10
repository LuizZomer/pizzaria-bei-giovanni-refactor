import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  IMenuRepository,
  CreateMenuData,
  FindAllMenuParams,
  UpdateMenuData,
} from '../../domain/repositories/menu.repository.interface';
import { Menu } from '../../domain/entities/menu.entity';

@Injectable()
export class PrismaMenuRepository implements IMenuRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateMenuData): Promise<void> {
    await this.prisma.menu.create({ data });
  }

  async findAll(
    params: FindAllMenuParams,
  ): Promise<{ menuItens: Menu[]; itensCount: number }> {
    const { page, take, search, size, type, status } = params;

    const menuCount = await this.prisma.menu.count({
      where: {
        name: { contains: search || undefined },
        size: { equals: size || undefined },
        type: { equals: type || undefined },
        status: status ? status === 'true' : undefined,
      },
    });

    const count = Math.ceil(menuCount / take);

    const menuItens = await this.prisma.menu.findMany({
      select: {
        id: true,
        description: true,
        name: true,
        OrderItems: false,
        size: true,
        type: true,
        value: true,
        status: true,
      },
      skip: (page - 1) * take,
      take,
      where: {
        name: { contains: search || undefined },
        size: { equals: size || undefined },
        type: { equals: type || undefined },
        status: status ? status === 'true' : undefined,
      },
    }) as unknown as Menu[];

    return { menuItens, itensCount: count };
  }

  async findOne(id: string): Promise<Menu | null> {
    return this.prisma.menu.findUnique({
      where: { id },
    }) as unknown as Menu | null;
  }

  async update(id: string, data: UpdateMenuData): Promise<void> {
    await this.prisma.menu.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.menu.delete({ where: { id } });
  }

  async count(id: string): Promise<number> {
    return this.prisma.menu.count({ where: { id } });
  }
}
