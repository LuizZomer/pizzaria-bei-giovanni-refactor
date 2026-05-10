import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { messageGenerator } from 'src/utils/function';
import { UpdateCustomerInfoDTO } from './dto/update-customer-info.dto';

@Injectable()
export class CustomerService {
  constructor(private readonly prisma: PrismaService) {}

  async create({
    email,
    fullName,
    idnr,
    password,
    status,
    loyalty_points,
  }: CreateCustomerDto) {
    await this.existEmail(email);

    const encryptedPassword = await bcrypt.hash(
      password,
      await bcrypt.genSalt(),
    );

    await this.prisma.customer.create({
      data: {
        email,
        fullName,
        idnr,
        loyalty_points: loyalty_points || 0,
        status,
        password: encryptedPassword,
      },
    });

    return messageGenerator('create');
  }

  async updateCustomerInfo(id: string, payload: UpdateCustomerInfoDTO) {
    if (payload.password)
      payload.password = await bcrypt.hash(
        payload.password,
        await bcrypt.genSalt(),
      );

    await this.prisma.customer.update({
      data: payload,
      where: {
        id,
      },
    });

    return messageGenerator('update');
  }

  async switchStatus(id: string) {
    const customerStatus = await this.prisma.customer.findFirst({
      select: {
        status: true,
      },
      where: {
        id,
      },
    });

    await this.prisma.customer.update({
      data: {
        status: !customerStatus.status,
      },
      where: {
        id,
      },
    });

    return messageGenerator('update');
  }

  async findOne(id: string) {
    const customer = await this.prisma.customer.findUnique({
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
    });

    if (!customer) throw new NotFoundException('Id não existente');

    return customer;
  }

  async existEmail(email: string) {
    const customer = await this.prisma.customer.count({
      where: {
        email,
      },
    });

    if (customer) throw new BadRequestException('Vorhandene E-Mail');

    return true;
  }
}
