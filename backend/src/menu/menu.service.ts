import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { messageGenerator } from 'src/utils/function';

@Injectable()
export class MenuService {
  constructor(private readonly prisma: PrismaService) {}

  async switchStatus(id: string) {
    const menuStatus = await this.prisma.menu.findFirst({
      select: {
        status: true,
      },
      where: {
        id,
      },
    });

    await this.prisma.menu.update({
      data: {
        status: !menuStatus.status,
      },
      where: {
        id,
      },
    });

    return messageGenerator('update');
  }
}
