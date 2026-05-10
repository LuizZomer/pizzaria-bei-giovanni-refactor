import { Injectable } from '@nestjs/common';
import {
  IUserRepository,
  CreateUserData,
  FindAllUsersParams,
  UpdateUserData,
} from '../../domain/repositories/user.repository.interface';
import { User } from '../../domain/entities/user.entity';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserData): Promise<void> {
    await this.prisma.user.create({ data });
  }

  async findAll({
    page,
    take,
    search,
    role,
  }: FindAllUsersParams): Promise<{ users: User[]; usersCount: number }> {
    const where = {
      fullName: { contains: search || undefined },
      role: { equals: role || undefined },
    };

    const total = await this.prisma.user.count({ where });
    const usersCount = Math.ceil(total / take);

    const rows = await this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        username: true,
        role: true,
        idnr: true,
        function: true,
        workload: true,
        status: true,
        lastAccess: true,
        createdAt: true,
        updateAt: true,
      },
      take,
      skip: (page - 1) * take,
      where,
    });

    const users = rows.map((row) => {
      const user = new User();
      Object.assign(user, row);
      return user;
    });

    return { users, usersCount };
  }

  async findOne(id: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({
      select: {
        id: true,
        fullName: true,
        username: true,
        role: true,
        idnr: true,
        function: true,
        workload: true,
        status: true,
        lastAccess: true,
        createdAt: true,
        updateAt: true,
      },
      where: { id },
    });

    if (!row) return null;
    const user = new User();
    Object.assign(user, row);
    return user;
  }

  async findByUsername(username: string): Promise<User | null> {
    const row = await this.prisma.user.findFirst({ where: { username } });
    if (!row) return null;
    const user = new User();
    Object.assign(user, row);
    return user;
  }

  async update(id: string, data: UpdateUserData): Promise<void> {
    await this.prisma.user.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  async countByRole(role: string): Promise<number> {
    return this.prisma.user.count({ where: { role } });
  }

  async countByUsername(username: string): Promise<number> {
    return this.prisma.user.count({ where: { username } });
  }
}
