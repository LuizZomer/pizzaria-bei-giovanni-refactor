import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  IContactRepository,
  CreateContactData,
  UpdateContactData,
} from '../../domain/repositories/contact.repository.interface';
import { Contact } from '../../domain/entities/contact.entity';

@Injectable()
export class PrismaContactRepository implements IContactRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateContactData): Promise<void> {
    await this.prisma.contact.create({ data });
  }

  async findAll(): Promise<Contact[]> {
    return this.prisma.contact.findMany() as unknown as Contact[];
  }

  async findOne(id: string): Promise<Contact | null> {
    return this.prisma.contact.findUnique({
      where: { id },
    }) as unknown as Contact | null;
  }

  async update(id: string, data: UpdateContactData): Promise<void> {
    await this.prisma.contact.update({ data, where: { id } });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.contact.delete({ where: { id } });
  }
}
