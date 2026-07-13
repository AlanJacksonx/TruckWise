import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TrucksService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllTrucks() {
    return this.prisma.truck.findMany();
  }

  async createTruck(data: any) {
    return this.prisma.truck.create({ data });
  }
}
