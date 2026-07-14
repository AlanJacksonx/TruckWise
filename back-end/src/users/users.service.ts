import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getDrivers() {
    return this.prisma.user.findMany({ where: { role: 'DRIVER' } });
  }

  async getMyDrivers(managerId: string) {
    return this.prisma.user.findMany({ where: { role: 'DRIVER', managerId } });
  }

  async createUser(data: any) {
    return this.prisma.user.create({ data });
  }
}
