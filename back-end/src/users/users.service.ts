import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getDrivers() {
    return this.prisma.user.findMany({
      where: { role: 'DRIVER' },
      include: {
        trucks: true,
        _count: { select: { trips: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getMyDrivers(managerId: string) {
    return this.prisma.user.findMany({
      where: { role: 'DRIVER', managerId },
      include: {
        trucks: true,
        _count: { select: { trips: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async createUser(data: any) {
    return this.prisma.user.create({ data });
  }
}
