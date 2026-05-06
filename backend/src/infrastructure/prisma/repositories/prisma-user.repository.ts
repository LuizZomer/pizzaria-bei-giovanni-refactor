import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateUserData,
  FindAllUsersParams,
  IUserRepository,
  UpdateUserData,
} from 'src/domain/repositories/user.repository.interface';
import { User } from 'src/domain/entities/user.entity';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserData): Promise<void> {
    await this.prisma.user.create({ data });
  }

  async findAll(
    params: FindAllUsersParams,
  ): Promise<{ users: User[]; usersCount: number }> {
    const where = {
      fullName: { contains: params.search || undefined },
      role: { equals: params.role || undefined },
    };

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        select: {
          Finance: false,
          fullName: true,
          id: true,
          createdAt: true,
          function: true,
          idnr: true,
          lastAccess: true,
          password: false,
          Revenue: false,
          role: true,
          status: true,
          updateAt: false,
          username: true,
          workload: true,
        },
        take: params.take,
        skip: (params.page - 1) * params.take,
        where,
      }),
    ]);

    const usersCount = Math.ceil(total / params.take);
    return { users: users as unknown as User[], usersCount };
  }

  async findOne(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      select: {
        fullName: true,
        createdAt: true,
        function: true,
        id: true,
        idnr: true,
        lastAccess: true,
        role: true,
        status: true,
        username: true,
        workload: true,
        password: false,
        Finance: false,
        Revenue: false,
        updateAt: false,
      },
      where: { id },
    });
    return user as unknown as User | null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const user = await this.prisma.user.findFirst({ where: { username } });
    return user as unknown as User | null;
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
